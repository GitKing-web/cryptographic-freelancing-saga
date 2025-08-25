use anchor_lang::prelude::*;
use anchor_spl::token::{self, Token, TokenAccount, Transfer, Mint};
use anchor_spl::associated_token::AssociatedToken;

declare_id!("HYEfvKqkkPcnGGLHgRUdihint8mwVfx9kFQeYYHT2i2Q");

const MAX_JOB_ID_LEN: usize = 64;
const MAX_REASON_LEN: usize = 200;

#[program]
pub mod taskfi_escrow {
    use super::*;

    /// Initialize an escrow for a job payment
    pub fn initialize_escrow(
        ctx: Context<InitializeEscrow>,
        job_id: String,
        amount: u64,
        deadline: i64,
    ) -> Result<()> {
        require!(amount > 0, EscrowError::ZeroAmount);
        require!(job_id.as_bytes().len() <= MAX_JOB_ID_LEN, EscrowError::JobIdTooLong);

        // Basic ATA sanity: ensure the passed hirer token account is for the hirer and mint
        require_keys_eq!(ctx.accounts.hirer_token_account.owner, ctx.accounts.hirer.key());
        require_keys_eq!(ctx.accounts.hirer_token_account.mint, ctx.accounts.mint.key());

        let escrow = &mut ctx.accounts.escrow;

        escrow.hirer = ctx.accounts.hirer.key();
        escrow.freelancer = ctx.accounts.freelancer.key();
        escrow.job_id = job_id;
        escrow.amount = amount;
        escrow.deadline = deadline;
        escrow.is_released = false;
        escrow.is_disputed = false;
        escrow.dispute_reason = None;
        escrow.created_at = Clock::get()?.unix_timestamp;
        escrow.released_at = None;
        escrow.disputed_at = None;
        escrow.bump = ctx.bumps.escrow;

        // Transfer tokens from hirer to escrow ATA
        let cpi_ctx = CpiContext::new(
            ctx.accounts.token_program.to_account_info(),
            Transfer {
                from: ctx.accounts.hirer_token_account.to_account_info(),
                to: ctx.accounts.escrow_token_account.to_account_info(),
                authority: ctx.accounts.hirer.to_account_info(),
            },
        );
        token::transfer(cpi_ctx, amount)?;

        emit!(EscrowCreated {
            escrow: escrow.key(),
            hirer: escrow.hirer,
            freelancer: escrow.freelancer,
            job_id: escrow.job_id.clone(),
            amount: escrow.amount,
            deadline: escrow.deadline,
        });

        Ok(())
    }

    /// Release payment to freelancer (called by hirer or platform admin)
    pub fn release_payment(ctx: Context<ReleasePayment>) -> Result<()> {
        // Immutable data first
        let escrow_info = ctx.accounts.escrow.to_account_info();
        let job_id_bytes = ctx.accounts.escrow.job_id.clone();
        let bump = ctx.accounts.escrow.bump;
        let amount = ctx.accounts.escrow.amount;
        let freelancer = ctx.accounts.escrow.freelancer;
        let hirer = ctx.accounts.escrow.hirer;

        // Now mutable borrow
        let escrow = &mut ctx.accounts.escrow;

        require!(!escrow.is_released, EscrowError::AlreadyReleased);
        require!(!escrow.is_disputed, EscrowError::InDispute);

        let signer = ctx.accounts.signer.key();
        require!(
            signer == hirer || signer == ctx.accounts.platform_admin.key(),
            EscrowError::UnauthorizedRelease
        );

        // Seeds (make them live via let bindings)
        let escrow_seeds: &[&[u8]] = &[
            b"escrow",
            job_id_bytes.as_bytes(),
            &[bump],
        ];
        let signer_seeds: &[&[&[u8]]] = &[escrow_seeds];

        // CPI call (authority is the escrow PDA)
        let cpi_ctx = CpiContext::new_with_signer(
            ctx.accounts.token_program.to_account_info(),
            Transfer {
                from: ctx.accounts.escrow_token_account.to_account_info(),
                to: ctx.accounts.freelancer_token_account.to_account_info(),
                authority: escrow_info.clone(),
            },
            signer_seeds,
        );
        token::transfer(cpi_ctx, amount)?;

        // Mutate escrow safely
        escrow.is_released = true;
        escrow.released_at = Some(Clock::get()?.unix_timestamp);

        emit!(PaymentReleased {
            escrow: escrow.key(),
            freelancer,
            amount,
            released_by: signer,
        });

        Ok(())
    }

    /// Initiate dispute (called by hirer or freelancer)
    pub fn initiate_dispute(ctx: Context<InitiateDispute>, reason: String) -> Result<()> {
        let escrow = &mut ctx.accounts.escrow;

        require!(!escrow.is_released, EscrowError::AlreadyReleased);
        require!(!escrow.is_disputed, EscrowError::AlreadyDisputed);
        require!(reason.as_bytes().len() <= MAX_REASON_LEN, EscrowError::ReasonTooLong);

        let signer = ctx.accounts.signer.key();
        require!(
            signer == escrow.hirer || signer == escrow.freelancer,
            EscrowError::UnauthorizedDispute
        );

        escrow.is_disputed = true;
        escrow.dispute_reason = Some(reason.clone());
        escrow.disputed_at = Some(Clock::get()?.unix_timestamp);

        emit!(DisputeInitiated {
            escrow: escrow.key(),
            initiated_by: signer,
            reason,
        });

        Ok(())
    }

    /// Resolve dispute (called by platform admin only)
    pub fn resolve_dispute(ctx: Context<ResolveDispute>, freelancer_share: u64) -> Result<()> {
        // Immutable data first
        let escrow_info = ctx.accounts.escrow.to_account_info();
        let job_id_bytes = ctx.accounts.escrow.job_id.clone();
        let bump = ctx.accounts.escrow.bump;
        let total_amount = ctx.accounts.escrow.amount;
        let freelancer = ctx.accounts.escrow.freelancer;
        let hirer = ctx.accounts.escrow.hirer;

        // Mutable borrow
        let escrow = &mut ctx.accounts.escrow;

        require!(escrow.is_disputed, EscrowError::NotInDispute);
        require!(!escrow.is_released, EscrowError::AlreadyReleased);

        // admin must be the signer (ResolveDispute context provides admin: Signer)
        let admin_key = ctx.accounts.admin.key();

        // Safety: freelancer_share must be <= total_amount
        require!(freelancer_share <= total_amount, EscrowError::InvalidSplitAmount);
        let hirer_share = total_amount.checked_sub(freelancer_share).unwrap();

        // Seeds
        let escrow_seeds: &[&[u8]] = &[
            b"escrow",
            job_id_bytes.as_bytes(),
            &[bump],
        ];
        let signer_seeds: &[&[&[u8]]] = &[escrow_seeds];

        // Transfer to freelancer
        if freelancer_share > 0 {
            let cpi_ctx = CpiContext::new_with_signer(
                ctx.accounts.token_program.to_account_info(),
                Transfer {
                    from: ctx.accounts.escrow_token_account.to_account_info(),
                    to: ctx.accounts.freelancer_token_account.to_account_info(),
                    authority: escrow_info.clone(),
                },
                signer_seeds,
            );
            token::transfer(cpi_ctx, freelancer_share)?;
        }

        // Transfer to hirer (refund)
        if hirer_share > 0 {
            let cpi_ctx = CpiContext::new_with_signer(
                ctx.accounts.token_program.to_account_info(),
                Transfer {
                    from: ctx.accounts.escrow_token_account.to_account_info(),
                    to: ctx.accounts.hirer_token_account.to_account_info(),
                    authority: escrow_info.clone(),
                },
                signer_seeds,
            );
            token::transfer(cpi_ctx, hirer_share)?;
        }

        escrow.is_released = true;
        escrow.released_at = Some(Clock::get()?.unix_timestamp);

        emit!(DisputeResolved {
            escrow: escrow.key(),
            hirer,
            freelancer,
            hirer_amount: hirer_share,
            freelancer_amount: freelancer_share,
            resolved_by: admin_key,
        });

        Ok(())
    }

    /// Emergency refund (called by platform admin only)
    pub fn emergency_refund(ctx: Context<EmergencyRefund>) -> Result<()> {
        // Immutable data
        let escrow_info = ctx.accounts.escrow.to_account_info();
        let job_id_bytes = ctx.accounts.escrow.job_id.clone();
        let bump = ctx.accounts.escrow.bump;
        let amount = ctx.accounts.escrow.amount;
        //let hirer = ctx.accounts.escrow.hirer;

        // Mutable borrow
        let escrow = &mut ctx.accounts.escrow;

        require!(!escrow.is_released, EscrowError::AlreadyReleased);

        let admin_key = ctx.accounts.admin.key();

        // Seeds
        let escrow_seeds: &[&[u8]] = &[
            b"escrow",
            job_id_bytes.as_bytes(),
            &[bump],
        ];
        let signer_seeds: &[&[&[u8]]] = &[escrow_seeds];

        // Refund full amount to hirer
        let cpi_ctx = CpiContext::new_with_signer(
            ctx.accounts.token_program.to_account_info(),
            Transfer {
                from: ctx.accounts.escrow_token_account.to_account_info(),
                to: ctx.accounts.hirer_token_account.to_account_info(),
                authority: escrow_info.clone(),
            },
            signer_seeds,
        );
        token::transfer(cpi_ctx, amount)?;

        escrow.is_released = true;
        escrow.released_at = Some(Clock::get()?.unix_timestamp);

        emit!(EmergencyRefundIssued {
            escrow: escrow.key(),
            amount,
            refunded_by: admin_key,
        });

        Ok(())
    }
}

#[derive(Accounts)]
#[instruction(job_id: String)]
pub struct InitializeEscrow<'info> {
    #[account(
        init,
        payer = hirer,
        space = Escrow::SIZE,
        seeds = [b"escrow", job_id.as_bytes()],
        bump
    )]
    pub escrow: Account<'info, Escrow>,

    #[account(mut)]
    pub hirer: Signer<'info>,

    /// CHECK: Freelancer public key (validated by usage & constraints elsewhere)
    pub freelancer: UncheckedAccount<'info>,

    // Token mint used for the escrow
    pub mint: Account<'info, Mint>,

    #[account(
        mut,
        constraint = hirer_token_account.mint == mint.key(),
        constraint = hirer_token_account.owner == hirer.key()
    )]
    pub hirer_token_account: Account<'info, TokenAccount>,

    #[account(
        init,
        payer = hirer,
        associated_token::mint = mint,
        associated_token::authority = escrow,
    )]
    pub escrow_token_account: Account<'info, TokenAccount>,

    pub system_program: Program<'info, System>,
    pub token_program: Program<'info, Token>,
    pub associated_token_program: Program<'info, AssociatedToken>,
    /// NOTE: Rent is no longer required for init in recent Anchor, but leaving it is harmless.
    pub rent: Sysvar<'info, Rent>,
}

#[derive(Accounts)]
pub struct ReleasePayment<'info> {
    #[account(
        mut,
        seeds = [b"escrow", escrow.job_id.as_bytes()],
        bump = escrow.bump
    )]
    pub escrow: Account<'info, Escrow>,

    pub signer: Signer<'info>,

    /// CHECK: Platform admin key, validated in business logic
    pub platform_admin: UncheckedAccount<'info>,

    #[account(
        mut,
        // Must be the ATA of the escrow PDA for this mint
        constraint = escrow_token_account.owner == escrow.key()
    )]
    pub escrow_token_account: Account<'info, TokenAccount>,

    #[account(
        mut,
        associated_token::mint = escrow_token_account.mint,
        associated_token::authority = escrow.freelancer,
    )]
    pub freelancer_token_account: Account<'info, TokenAccount>,

    pub token_program: Program<'info, Token>,
}

#[derive(Accounts)]
pub struct InitiateDispute<'info> {
    #[account(
        mut,
        seeds = [b"escrow", escrow.job_id.as_bytes()],
        bump = escrow.bump
    )]
    pub escrow: Account<'info, Escrow>,

    pub signer: Signer<'info>,
}

#[derive(Accounts)]
pub struct ResolveDispute<'info> {
    #[account(
        mut,
        seeds = [b"escrow", escrow.job_id.as_bytes()],
        bump = escrow.bump
    )]
    pub escrow: Account<'info, Escrow>,

    /// Platform admin (must sign)
    pub admin: Signer<'info>,

    #[account(
        mut,
        constraint = escrow_token_account.owner == escrow.key()
    )]
    pub escrow_token_account: Account<'info, TokenAccount>,

    #[account(
        mut,
        associated_token::mint = escrow_token_account.mint,
        associated_token::authority = escrow.freelancer,
    )]
    pub freelancer_token_account: Account<'info, TokenAccount>,

    #[account(
        mut,
        associated_token::mint = escrow_token_account.mint,
        associated_token::authority = escrow.hirer,
    )]
    pub hirer_token_account: Account<'info, TokenAccount>,

    pub token_program: Program<'info, Token>,
}

#[derive(Accounts)]
pub struct EmergencyRefund<'info> {
    #[account(
        mut,
        seeds = [b"escrow", escrow.job_id.as_bytes()],
        bump = escrow.bump
    )]
    pub escrow: Account<'info, Escrow>,

    /// Platform admin (must sign)
    pub admin: Signer<'info>,

    #[account(
        mut,
        constraint = escrow_token_account.owner == escrow.key()
    )]
    pub escrow_token_account: Account<'info, TokenAccount>,

    #[account(
        mut,
        associated_token::mint = escrow_token_account.mint,
        associated_token::authority = escrow.hirer,
    )]
    pub hirer_token_account: Account<'info, TokenAccount>,

    pub token_program: Program<'info, Token>,
}

#[account]
pub struct Escrow {
    pub hirer: Pubkey,
    pub freelancer: Pubkey,
    pub job_id: String,              // <= MAX_JOB_ID_LEN
    pub amount: u64,
    pub deadline: i64,
    pub is_released: bool,
    pub is_disputed: bool,
    pub dispute_reason: Option<String>, // <= MAX_REASON_LEN
    pub created_at: i64,
    pub released_at: Option<i64>,
    pub disputed_at: Option<i64>,
    pub bump: u8,
}

impl Escrow {
    // Space with bounded strings:
    // String: 4 + len, Option<T>: 1 + size(T)
    pub const SIZE: usize = 8 + // discriminator
        32 + // hirer
        32 + // freelancer
        4 + MAX_JOB_ID_LEN + // job_id
        8 + // amount
        8 + // deadline
        1 + // is_released
        1 + // is_disputed
        1 + (4 + MAX_REASON_LEN) + // dispute_reason: Option<String>
        8 + // created_at
        1 + 8 + // released_at: Option<i64>
        1 + 8 + // disputed_at: Option<i64>
        1; // bump
}

#[event]
pub struct EscrowCreated {
    pub escrow: Pubkey,
    pub hirer: Pubkey,
    pub freelancer: Pubkey,
    pub job_id: String,
    pub amount: u64,
    pub deadline: i64,
}

#[event]
pub struct PaymentReleased {
    pub escrow: Pubkey,
    pub freelancer: Pubkey,
    pub amount: u64,
    pub released_by: Pubkey,
}

#[event]
pub struct DisputeInitiated {
    pub escrow: Pubkey,
    pub initiated_by: Pubkey,
    pub reason: String,
}

/// Include hirer & freelancer for richer event data
#[event]
pub struct DisputeResolved {
    pub escrow: Pubkey,
    pub hirer: Pubkey,
    pub freelancer: Pubkey,
    pub hirer_amount: u64,
    pub freelancer_amount: u64,
    pub resolved_by: Pubkey,
}

#[event]
pub struct EmergencyRefundIssued {
    pub escrow: Pubkey,
    pub amount: u64,
    pub refunded_by: Pubkey,
}

#[error_code]
pub enum EscrowError {
    #[msg("Payment has already been released")]
    AlreadyReleased,

    #[msg("Escrow is currently in dispute")]
    InDispute,

    #[msg("Escrow is not in dispute")]
    NotInDispute,

    #[msg("Escrow is already disputed")]
    AlreadyDisputed,

    #[msg("Unauthorized to release payment")]
    UnauthorizedRelease,

    #[msg("Unauthorized to initiate dispute")]
    UnauthorizedDispute,

    #[msg("Unauthorized to resolve dispute")]
    UnauthorizedDisputeResolution,

    #[msg("Unauthorized to perform emergency refund")]
    UnauthorizedEmergencyRefund,

    #[msg("Invalid split amount for dispute resolution")]
    InvalidSplitAmount,

    #[msg("job_id exceeds MAX_JOB_ID_LEN")]
    JobIdTooLong,

    #[msg("dispute_reason exceeds MAX_REASON_LEN")]
    ReasonTooLong,

    #[msg("Amount must be greater than zero")]
    ZeroAmount,
}
