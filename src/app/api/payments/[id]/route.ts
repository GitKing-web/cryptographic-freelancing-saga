import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions, PermissionService } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'

const updatePaymentSchema = z.object({
  status: z.enum(['PENDING', 'ESCROW', 'RELEASED', 'REFUNDED', 'DISPUTED']).optional(),
  disputeReason: z.string().min(10).max(500).optional(),
  escrowAddress: z.string().optional(),
  transactionHash: z.string().optional(),
  releaseDate: z.string().datetime().optional(),
})


// GET /api/payments/[id]
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  try {
    const session = await getServerSession(authOptions)
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const payment = await prisma.payment.findUnique({
      where: { id: id },
      include: {
        payer: {
          select: {
            id: true,
            name: true,
            username: true,
            avatarUrl: true,
            isVerified: true,
          },
        },
        job: {
          select: {
            id: true,
            title: true,
            status: true,
            budget: true,
            hirerId: true,
            freelancerId: true,
            freelancer: {
              select: {
                id: true,
                name: true,
                username: true,
                avatarUrl: true,
                isVerified: true,
              },
            },
            hirer: {
              select: {
                id: true,
                name: true,
                username: true,
                avatarUrl: true,
                isVerified: true,
              },
            },
          },
        },
        gig: {
          select: {
            id: true,
            title: true,
            status: true,
            freelancerId: true,
            freelancer: {
              select: {
                id: true,
                name: true,
                username: true,
                avatarUrl: true,
                isVerified: true,
              },
            },
          },
        },
      },
    })

    if (!payment) {
      return NextResponse.json({ error: 'Payment not found' }, { status: 404 })
    }

    const freelancerId = payment.job?.freelancerId || payment.gig?.freelancerId
    const canView =
      payment.fromUserId === session.user.id ||
      freelancerId === session.user.id ||
      PermissionService.canAccessUserManagement(session.user.role)

    if (!canView) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    let escrowInfo = null
    if (payment.status === 'ESCROW' && payment.escrowAddress) {
      escrowInfo = {
        address: payment.escrowAddress,
        amount: payment.amount,
        currency: payment.currency,
        canRelease:
          payment.fromUserId === session.user.id ||
          PermissionService.canAccessUserManagement(session.user.role),
        canDispute: payment.fromUserId === session.user.id,
        releaseDate: payment.releaseDate,
      }
    }

    return NextResponse.json({ payment: { ...payment, escrowInfo } })
  } catch (error) {
    console.error('Get payment error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}


// PUT /api/payments/[id]
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  try {
    const session = await getServerSession(authOptions)
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const updateData = updatePaymentSchema.parse(body)

    const payment = await prisma.payment.findUnique({
      where: { id: id },
      include: {
        job: { select: { id: true, title: true, hirerId: true, freelancerId: true, status: true } },
        gig: { select: { id: true, title: true, freelancerId: true } },
      },
    })

    if (!payment) {
      return NextResponse.json({ error: 'Payment not found' }, { status: 404 })
    }

    const freelancerId = payment.job?.freelancerId || payment.gig?.freelancerId
    let canUpdate = false
    let updatePayload: any = {}

    if (updateData.status) {
      switch (updateData.status) {
        case 'RELEASED':
          canUpdate =
            payment.fromUserId === session.user.id ||
            PermissionService.canAccessUserManagement(session.user.role)
          if (payment.status !== 'ESCROW') {
            return NextResponse.json({ error: 'Only ESCROW payments can be released' }, { status: 400 })
          }
          updatePayload = { status: 'RELEASED', releaseDate: new Date() }
          break

        case 'DISPUTED':
          canUpdate = payment.fromUserId === session.user.id
          if (payment.status !== 'ESCROW') {
            return NextResponse.json({ error: 'Only ESCROW payments can be disputed' }, { status: 400 })
          }
          updatePayload = { status: 'DISPUTED', disputeReason: updateData.disputeReason }
          break

        case 'REFUNDED':
          canUpdate = PermissionService.canAccessUserManagement(session.user.role)
          if (payment.status !== 'DISPUTED') {
            return NextResponse.json({ error: 'Only DISPUTED payments can be refunded' }, { status: 400 })
          }
          updatePayload = { status: 'REFUNDED', releaseDate: new Date() }
          break

        case 'ESCROW':
          canUpdate = PermissionService.canAccessUserManagement(session.user.role)
          if (payment.status !== 'PENDING') {
            return NextResponse.json({ error: 'Only PENDING payments can move to ESCROW' }, { status: 400 })
          }
          updatePayload = {
            status: 'ESCROW',
            escrowAddress: updateData.escrowAddress,
            transactionHash: updateData.transactionHash,
          }
          break

        default:
          return NextResponse.json({ error: 'Invalid status update' }, { status: 400 })
      }
    } else {
      // Admin updating escrow details without status change
      canUpdate = PermissionService.canAccessUserManagement(session.user.role)
      updatePayload = {
        escrowAddress: updateData.escrowAddress,
        transactionHash: updateData.transactionHash,
        releaseDate: updateData.releaseDate ? new Date(updateData.releaseDate) : undefined,
      }
    }

    if (!canUpdate) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const updatedPayment = await prisma.$transaction(async (tx) => {
      const updated = await tx.payment.update({
        where: { id: params.id },
        data: updatePayload,
        include: {
          payer: { select: { id: true, name: true, username: true } },
          job: { select: { id: true, title: true, freelancer: { select: { id: true, name: true } } } },
          gig: { select: { id: true, title: true, freelancer: { select: { id: true, name: true } } } },
        },
      })

      // Handle side effects
      if (updateData.status === 'RELEASED' && freelancerId) {
        if (payment.job) {
          await tx.job.update({ where: { id: payment.job.id }, data: { status: 'COMPLETED' } })
        }
        await tx.user.update({
          where: { id: freelancerId },
          data: { completedJobs: { increment: 1 } },
        })
        await tx.notification.create({
          data: {
            userId: freelancerId,
            type: 'PAYMENT_RELEASED',
            title: 'Payment Released!',
            message: `Your payment of ${payment.amount} ${payment.currency} has been released`,
            data: { paymentId: payment.id },
          },
        })
      }

      if (updateData.status === 'DISPUTED') {
        const admins = await tx.user.findMany({ where: { role: 'ADMIN' }, select: { id: true } })
        for (const admin of admins) {
          await tx.notification.create({
            data: {
              userId: admin.id,
              type: 'PAYMENT_DISPUTED',
              title: 'Payment Dispute',
              message: `Payment dispute opened for ${payment.amount} ${payment.currency}`,
              data: { paymentId: payment.id, disputeReason: updateData.disputeReason },
            },
          })
        }
        if (freelancerId) {
          await tx.notification.create({
            data: {
              userId: freelancerId,
              type: 'PAYMENT_DISPUTED',
              title: 'Payment Disputed',
              message: `A payment has been disputed. Please provide any relevant information.`,
              data: { paymentId: payment.id },
            },
          })
        }
      }

      if (updateData.status === 'REFUNDED') {
        await tx.notification.create({
          data: {
            userId: payment.fromUserId,
            type: 'PAYMENT_REFUNDED',
            title: 'Payment Refunded',
            message: `Your payment of ${payment.amount} ${payment.currency} has been refunded`,
            data: { paymentId: payment.id },
          },
        })
        await tx.user.update({
          where: { id: payment.fromUserId },
          data: { totalSpent: { decrement: payment.amount } },
        })
        if (freelancerId) {
          await tx.user.update({
            where: { id: freelancerId },
            data: { totalEarned: { decrement: payment.amount } },
          })
        }
      }

      return updated
    })

    return NextResponse.json({ payment: updatedPayment })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: 'Validation error', details: error.errors }, { status: 400 })
    }
    console.error('Update payment error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
