'use client'

import React, { useEffect, useState, useRef } from 'react'
import { Buffer } from 'buffer';
import { useRouter } from 'next/navigation'
import { useWallet } from '@solana/wallet-adapter-react'
import { WalletMultiButton } from '@solana/wallet-adapter-react-ui'
import { signIn, signOut, useSession, getSession } from 'next-auth/react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { useToast } from '@/hooks/use-toast'
import { SigninMessage } from '@/lib/auth/SigninMessage'
import { ThemeToggle } from '@/components/ui/theme-toggle'
import { Shield, Zap, Users, TrendingUp, ArrowRight, UserPlus, Search, Lock, MessageSquare, CheckCircle, Award } from 'lucide-react'
import bs58 from 'bs58'
import Web3Animation from '@/components/ui/Web3Animation';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export default function Home() {
  const router = useRouter()
  const { toast } = useToast()
  const { data: session } = useSession()
  const [isSigningIn, setIsSigningIn] = useState(false)
  const [mounted, setMounted] = useState(false)
  const [scrolled, setScrolled] = useState(false);
  
  const heroRef = useRef(null);
  const featuresRef = useRef(null);
  const bentoGridRef = useRef(null);
  const statsRef = useRef(null);
  const ctaRef = useRef(null);
  const footerRef = useRef(null);

  const { publicKey, signMessage, connected } = useWallet()

  useEffect(() => {
    setMounted(true);

    const handleScroll = () => {
      setScrolled(window.scrollY > 10);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [])

  useEffect(() => {
    if (!mounted) return;

    // Mouse move effects for bento cards
    const cards = document.querySelectorAll('.bento-card');
    cards.forEach(card => {
      card.addEventListener('mousemove', (e: MouseEvent) => {
        const rect = (card as HTMLElement).getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        (card as HTMLElement).style.setProperty('--x', `${x}px`);
        (card as HTMLElement).style.setProperty('--y', `${y}px`);
      });
    });

    // Initial hero animation (happens once on load)
    gsap.fromTo(heroRef.current, { opacity: 0 }, { opacity: 1, duration: 1, delay: 0.2 });
    gsap.fromTo(".animate-fadeIn", { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.8, stagger: 0.2, ease: "power3.out", delay: 0.5 });

    // Repeatable scroll animations with refresh
    const animateSectionRepeatable = (ref: React.RefObject<HTMLElement>, elements: string) => {
      if (ref.current) {
        gsap.fromTo(
          elements,
          { opacity: 0, y: 50, scale: 0.95 },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 0.8,
            stagger: 0.2,
            ease: "power3.out",
            scrollTrigger: {
              trigger: ref.current,
              start: "top 85%",
              end: "bottom 15%",
              toggleActions: "play reverse play reverse", // This makes it repeat every time
              onEnter: () => console.log("Entering section"),
              onLeave: () => console.log("Leaving section"),
              onEnterBack: () => console.log("Entering back"),
              onLeaveBack: () => console.log("Leaving back"),
            }
          }
        );
      }
    };

    // Apply repeatable animations to all sections
    animateSectionRepeatable(featuresRef, ".premium-card");
    animateSectionRepeatable(bentoGridRef, ".bento-card");
    animateSectionRepeatable(ctaRef, ".cta-animate");
    animateSectionRepeatable(footerRef, ".footer-animate");

    // Special stats animation that resets and replays
    if (statsRef.current) {
      const counters = gsap.utils.toArray<HTMLElement>(".stat-number");
      
      counters.forEach(counter => {
        const initialVal = parseFloat(counter.innerText.replace(/[^0-9.]/g, '')) || 0;
        const suffix = counter.innerText.replace(/[0-9.,]/g, '');
        let target = { val: 0 };

        ScrollTrigger.create({
          trigger: counter,
          start: "top 90%",
          end: "bottom 10%",
          toggleActions: "play reverse play reverse",
          onEnter: () => {
            target.val = 0;
            gsap.to(target, {
              val: initialVal,
              duration: 2,
              ease: "power2.out",
              onUpdate: () => {
                counter.innerText = target.val.toLocaleString('en-US', { 
                  maximumFractionDigits: suffix.includes('%') ? 1 : 0,
                  minimumFractionDigits: suffix.includes('%') ? 1 : 0 
                }) + suffix;
              }
            });
          },
          onLeave: () => {
            gsap.to(target, {
              val: 0,
              duration: 0.5,
              ease: "power2.in",
              onUpdate: () => {
                counter.innerText = target.val.toLocaleString('en-US', { 
                  maximumFractionDigits: suffix.includes('%') ? 1 : 0,
                  minimumFractionDigits: suffix.includes('%') ? 1 : 0 
                }) + suffix;
              }
            });
          },
          onEnterBack: () => {
            target.val = 0;
            gsap.to(target, {
              val: initialVal,
              duration: 2,
              ease: "power2.out",
              onUpdate: () => {
                counter.innerText = target.val.toLocaleString('en-US', { 
                  maximumFractionDigits: suffix.includes('%') ? 1 : 0,
                  minimumFractionDigits: suffix.includes('%') ? 1 : 0 
                }) + suffix;
              }
            });
          },
          onLeaveBack: () => {
            gsap.to(target, {
              val: 0,
              duration: 0.5,
              ease: "power2.in",
              onUpdate: () => {
                counter.innerText = target.val.toLocaleString('en-US', { 
                  maximumFractionDigits: suffix.includes('%') ? 1 : 0,
                  minimumFractionDigits: suffix.includes('%') ? 1 : 0 
                }) + suffix;
              }
            });
          }
        });
      });
    }

    // Cleanup function to kill all ScrollTriggers
    return () => {
      ScrollTrigger.getAll().forEach(trigger => trigger.kill());
    };

  }, [mounted]);

  const handleWalletAuth = async () => {
    if (!publicKey || !signMessage) return
    
    setIsSigningIn(true)
    try {
      const message = new SigninMessage({
        domain: window.location.host,
        publicKey: publicKey.toString(),
        nonce: Math.random().toString(36).substring(7),
        statement: 'Sign this message to authenticate with TaskFi'
      })

      const messageToSign = message.prepare()
      const signature = await signMessage(new TextEncoder().encode(messageToSign));
      const signatureBase58 = bs58.encode(signature);

      const result = await signIn('credentials', {
        message: JSON.stringify({
          domain: message.domain,
          publicKey: message.publicKey,
          nonce: message.nonce,
          statement: message.statement,
        }),
        signature: signatureBase58,
        redirect: false,
      })

      if (result?.error) {
        console.error('Sign in error:', result.error)
        toast({
          title: 'Authentication Failed',
          description: 'Please try connecting your wallet again.',
          variant: 'destructive'
        })
        return
      }

      const updatedSession = await getSession()
      
      if (updatedSession?.user?.id === 'new-user') {
        router.push('/onboarding')
      } else if (updatedSession?.user) {
        const dashboardPath = updatedSession.user.role === 'ADMIN' ? '/dashboard/admin' : 
                              updatedSession.user.role === 'FREELANCER' ? '/dashboard/freelancer' : '/dashboard/hirer'
        router.push(dashboardPath)
      }
      
    } catch (error) {
      console.error('Authentication error:', error)
      toast({
        title: 'Error',
        description: 'Failed to authenticate. Please try again.',
        variant: 'destructive'
      })
    } finally {
      setIsSigningIn(false)
    }
  }

  useEffect(() => {
    if (session && session.user.id === 'new-user') {
      router.push('/onboarding')
    } else if (session && session.user.id) {
      const dashboardPath = session.user.role === 'ADMIN' ? '/dashboard/admin' : 
                            session.user.role === 'FREELANCER' ? '/dashboard/freelancer' : '/dashboard/hirer'
      router.push(dashboardPath)
    }
  }, [session, router])

  const LoadingScreen = ({ text }: { text: string }) => (
    <div className="min-h-screen bg-gradient-to-br from-background to-background/80 flex items-center justify-center">
      <div className="text-center">
        <div className="w-8 h-8 bg-gradient-primary rounded-lg flex items-center justify-center mx-auto mb-4">
          <Zap className="h-5 w-5 text-white animate-pulse" />
        </div>
        <span className="text-xl font-bold gradient-text">TaskFi</span>
        <p className="text-muted-foreground mt-2">{text}</p>
      </div>
    </div>
  )

  let content = null;
  if (!mounted) {
    content = <LoadingScreen text="Loading..." />;
  } else if (session && session.user.id === 'new-user') {
    content = <LoadingScreen text="Redirecting to setup..." />;
  } else if (session && session.user.id) {
    content = <LoadingScreen text="Redirecting to dashboard..." />;
  } else {
    content = (
      <div className="min-h-screen bg-gradient-to-br from-background to-background/80">
        <header className={`nav-premium fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${scrolled ? 'nav-scrolled' : 'border-transparent'}`}>
          <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-6 flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 sm:w-12 sm:h-12 bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl flex items-center justify-center shadow-lg">
                <Zap className="h-5 w-5 sm:h-6 sm:w-6 text-white" />
              </div>
              <div>
                <span className="text-xl sm:text-2xl font-bold text-premium">TaskFi</span>
                <div className="text-xs text-muted-foreground font-medium tracking-wider">DECENTRALIZED MARKETPLACE</div>
              </div>
            </div>
            
            <div className="flex items-center space-x-2 sm:space-x-4">
              <ThemeToggle />
              {session ? (
                <Button onClick={() => signOut()} className="btn-premium text-sm sm:text-base" size="lg">Sign Out</Button>
              ) : (
                <WalletMultiButton className="btn-premium btn-glow text-sm sm:text-base">Connect Wallet</WalletMultiButton>
              )}
            </div>
          </div>
        </header>

        <main className="container mx-auto mt-10 px-4 sm:px-6 lg:px-8 pt-24 sm:pt-32">
          <div className="text-center max-w-4xl mx-auto" ref={heroRef}>
            <h1 className="font-wosker text-4xl sm:text-5xl md:text-6xl lg:text-7xl xl:text-9xl mb-6 animate-fadeIn uppercase tracking-tight leading-none">
              The Future of{' '}
              <span className="gradient-text">Freelancing</span>
            </h1>
            
            <p className="text-xl text-muted-foreground mb-12 max-w-2xl mx-auto animate-fadeIn">
              Connect with elite Web3 talent on Solana. Secure escrow payments, 
              exclusive job assignments, and a premium decentralized experience.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center mb-16 sm:mb-24 animate-fadeIn">
              {!connected ? (
                <WalletMultiButton className="btn-premium btn-glow">Connect Wallet</WalletMultiButton>
              ) : (
                <Button 
                  onClick={handleWalletAuth} 
                  disabled={isSigningIn}
                  variant="gradient"
                  size="xl"
                  className="btn-premium btn-glow hover:scale-105 transition-transform"
                >
                  {isSigningIn ? 'Authenticating...' : 'Enter TaskFi'}
                  <ArrowRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
                </Button>
              )}
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8 mb-16 sm:mb-24 grid-premium" ref={featuresRef}>
              <Card className="premium-card group">
                <CardHeader className="text-center">
                  <div className="w-16 h-16 sm:w-20 sm:h-20 mx-auto mb-4 sm:mb-6 rounded-full bg-gradient-to-r from-blue-500 to-purple-600 flex items-center justify-center transition-transform duration-500 group-hover:scale-110">
                    <Shield className="h-8 w-8 sm:h-10 sm:w-10 text-white transition-transform duration-500 group-hover:rotate-12" />
                  </div>
                  <CardTitle className="text-xl sm:text-2xl font-bold text-premium">Secure Escrow</CardTitle>
                </CardHeader>
                <CardContent className="text-center">
                  <CardDescription className="text-base sm:text-lg leading-relaxed">
                    Smart contract escrow secures funds, releasing only after verified work completion.
                  </CardDescription>
                </CardContent>
              </Card>

              <Card className="premium-card group">
                <CardHeader className="text-center">
                  <div className="w-16 h-16 sm:w-20 sm:h-20 mx-auto mb-4 sm:mb-6 rounded-full bg-gradient-to-r from-green-400 to-blue-500 flex items-center justify-center transition-transform duration-500 group-hover:scale-110">
                    <Users className="h-8 w-8 sm:h-10 sm:w-10 text-white transition-transform duration-500 group-hover:rotate-12" />
                  </div>
                  <CardTitle className="text-xl sm:text-2xl font-bold text-premium">Elite Talent</CardTitle>
                </CardHeader>
                <CardContent className="text-center">
                  <CardDescription className="text-base sm:text-lg leading-relaxed">
                    Access top Web3 developers, designers, and blockchain experts with guaranteed verified quality.
                  </CardDescription>
                </CardContent>
              </Card>

              <Card className="premium-card group sm:col-span-2 lg:col-span-1">
                <CardHeader className="text-center">
                  <div className="w-16 h-16 sm:w-20 sm:h-20 mx-auto mb-4 sm:mb-6 rounded-full bg-gradient-to-r from-purple-500 to-pink-500 flex items-center justify-center transition-transform duration-500 group-hover:scale-110">
                    <TrendingUp className="h-8 w-8 sm:h-10 sm:w-10 text-white transition-transform duration-500 group-hover:rotate-12" />
                  </div>
                  <CardTitle className="text-xl sm:text-2xl font-bold text-premium">Instant Payments</CardTitle>
                </CardHeader>
                <CardContent className="text-center">
                  <CardDescription className="text-base sm:text-lg leading-relaxed">
                    Lightning-fast USDC payments on Solana. No delays, no intermediaries, just pure Web3 efficiency.
                  </CardDescription>
                </CardContent>
              </Card>
            </div>

            <div className="mb-16 sm:mb-24">
              <h2 className="text-3xl sm:text-4xl font-bold mb-8 sm:mb-12 gradient-text">How It Works</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6 lg:gap-8" ref={bentoGridRef}>
<Card className="bento-card luxury-card col-start-1 row-start-2 col-span-2 md:col-start-1 md:row-start-2 md:col-span-2 md:row-span-1">                  <CardHeader>
                    <CardTitle className="text-xl sm:text-2xl font-bold text-white flex items-center gap-3 sm:gap-4">
                      <MessageSquare className="w-6 w-6 sm:w-8 sm:h-8 text-pink-400 flex-shrink-0" />
                      <span className="leading-tight">Collaborate</span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <CardDescription className="text-base sm:text-lg leading-relaxed text-gray-300">
                      Work with your chosen talent and track progress seamlessly.
                    </CardDescription>
                  </CardContent>
                </Card>

                <Card className="bento-card luxury-card">
                  <CardHeader>
                    <CardTitle className="text-lg sm:text-xl lg:text-2xl font-bold text-white flex items-center gap-3 sm:gap-4">
                      <UserPlus className="w-6 h-6 sm:w-8 sm:h-8 text-blue-400 flex-shrink-0" />
                      <span className="leading-tight">Sign Up & Find Your Match</span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <CardDescription className="text-sm sm:text-base lg:text-lg leading-relaxed text-gray-300">
                      Sign up, connect your Solana wallet, and find elite Web3 talent or jobs.
                    </CardDescription>
                  </CardContent>
                </Card>

                <Card className="bento-card luxury-card">
                  <CardHeader>
                    <CardTitle className="text-lg sm:text-xl lg:text-2xl font-bold text-white flex items-center gap-3 sm:gap-4">
                      <Lock className="w-6 h-6 sm:w-8 sm:h-8 text-green-400 flex-shrink-0" />
                      <span className="leading-tight">Secure Escrow</span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <CardDescription className="text-sm sm:text-base lg:text-lg leading-relaxed text-gray-300">
                      Fund the project with USDC, held securely in a smart contract.
                    </CardDescription>
                  </CardContent>
                </Card>

                <Card className="bento-card luxury-card">
                  <CardHeader>
                    <CardTitle className="text-lg sm:text-xl lg:text-2xl font-bold text-white flex items-center gap-3 sm:gap-4">
                      <CheckCircle className="w-6 h-6 sm:w-8 sm:h-8 text-teal-400 flex-shrink-0" />
                      <span className="leading-tight">Approve & Pay</span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <CardDescription className="text-sm sm:text-base lg:text-lg leading-relaxed text-gray-300">
                      Approve the work and funds are instantly released to the freelancer.
                    </CardDescription>
                  </CardContent>
                </Card>

                <Card className="bento-card luxury-card">
                  <CardHeader>
                    <CardTitle className="text-lg sm:text-xl lg:text-2xl font-bold text-white flex items-center gap-3 sm:gap-4">
                      <Award className="w-6 h-6 sm:w-8 sm:h-8 text-yellow-400 flex-shrink-0" />
                      <span className="leading-tight">Build Reputation</span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <CardDescription className="text-sm sm:text-base lg:text-lg leading-relaxed text-gray-300">
                      Complete jobs to enhance your on-chain reputation.
                    </CardDescription>
                  </CardContent>
                </Card>
              </div>
            </div>

            <div className="mb-16 sm:mb-24" ref={statsRef}>
              <h2 className="text-3xl sm:text-4xl font-bold mb-8 sm:mb-12 gradient-text">Trusted by the Best</h2>
              <div className="glass-premium rounded-3xl p-6 border border-white/10">
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
                  <div className="stat-premium">
                    <div className="stat-number">25000+</div>
                    <div className="text-muted-foreground text-sm sm:text-base lg:text-lg font-medium text-center">Elite<br/>Freelancers</div>
                    <div className="w-8 sm:w-12 h-1 bg-gradient-to-r from-blue-500 to-purple-600 mx-auto mt-3 rounded-full"></div>
                  </div>
                  <div className="stat-premium">
                    <div className="stat-number">$10M+</div>
                    <div className="text-muted-foreground text-sm sm:text-base lg:text-lg font-medium text-center">Volume<br/>Processed</div>
                    <div className="w-8 sm:w-12 h-1 bg-gradient-to-r from-green-400 to-blue-500 mx-auto mt-3 rounded-full"></div>
                  </div>
                  <div className="stat-premium">
                    <div className="stat-number">5000+</div>
                    <div className="text-muted-foreground text-sm sm:text-base lg:text-lg font-medium text-center">Projects<br/>Delivered</div>
                    <div className="w-8 sm:w-12 h-1 bg-gradient-to-r from-purple-500 to-pink-500 mx-auto mt-3 rounded-full"></div>
                  </div>
                  <div className="stat-premium">
                    <div className="stat-number">99.8%</div>
                    <div className="text-muted-foreground text-sm sm:text-base lg:text-lg font-medium text-center">Success<br/>Rate</div>
                    <div className="w-8 sm:w-12 h-1 bg-gradient-to-r from-yellow-400 to-orange-500 mx-auto mt-3 rounded-full"></div>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="text-center" ref={ctaRef}>
              <h2 className="text-2xl sm:text-3xl font-bold mb-4 cta-animate">Ready to Get Started?</h2>
              <p className="text-muted-foreground mb-8 cta-animate">
                Join thousands of Web3 professionals building the future.
              </p>
            </div>
          </div>
        </main>

        <footer className="bg-gradient-to-r from-gray-900 via-gray-800 to-gray-900 py-8 sm:py-12" ref={footerRef}>
          <div className="container mx-auto px-4 sm:px-6 lg:px-8 footer-animate">
            <div className="flex flex-col lg:flex-row items-center justify-between gap-8">
              <div className="text-center lg:text-left">
                <div className="flex items-center justify-center lg:justify-start space-x-3 mb-4">
                  <div className="w-10 h-10 sm:w-12 sm:h-12 bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl flex items-center justify-center shadow-lg">
                    <Zap className="h-5 w-5 sm:h-6 sm:w-6 text-white" />
                  </div>
                  <div>
                    <span className="text-xl sm:text-2xl font-bold text-premium">TaskFi</span>
                    <div className="text-xs text-muted-foreground font-medium tracking-wider">DECENTRALIZED MARKETPLACE</div>
                  </div>
                </div>
                <p className="text-gray-400 text-sm sm:text-base max-w-md mx-auto lg:mx-0">Premium decentralized marketplace for Web3 talent. Experience seamless, secure transactions.</p>
              </div>
              <div className="input-group footer-animate">
                <input
                  type="email"
                  placeholder="Your email here"
                  className="input"
                />
                <button type="submit" className="button--submit">
                  Subscribe
                </button>
              </div>
            </div>
            <style jsx>{`
              .input-group {
                display: flex;
                align-items: center;
                width: 100%;
                max-width: 350px;
              }
              .input {
                min-height: 45px;
                width: 100%;
                max-width: 250px;
                padding: 0 1rem;
                color: #fff;
                font-size: 14px;
                border: 1px solid #5e4dcd;
                border-radius: 6px 0 0 6px;
                background-color: transparent;
              }
              .button--submit {
                min-height: 45px;
                padding: .5em 1em;
                border: none;
                border-radius: 0 6px 6px 0;
                background: linear-gradient(to right, rgb(147, 51, 234), rgb(79, 70, 229));
                color: #fff;
                font-size: 14px;
                cursor: pointer;
                transition: all 0.3s ease-in-out;
                box-shadow: 0 0 20px rgba(147, 51, 234, 0.3);
                white-space: nowrap;
              }
              .button--submit:hover {
                transform: translateY(-1px);
                box-shadow: 0 0 25px rgba(147, 51, 234, 0.5);
              }
              .input:focus, .input:focus-visible {
                border-color: #3898EC;
                outline: none;
              }
              @media (min-width: 640px) {
                .input {
                  min-height: 50px;
                  font-size: 15px;
                }
                .button--submit {
                  min-height: 50px;
                  font-size: 15px;
                }
              }
            `}</style>
            <div className="mt-6 sm:mt-8 border-t border-gray-700 pt-4 sm:pt-6 text-center">
               <p className="text-gray-500 text-sm sm:text-base">© {new Date().getFullYear()} TaskFi. All Rights Reserved.</p>
            </div>
          </div>
        </footer>
      </div>
    );
  }

  return (
    <>
      <Web3Animation />
      {content}
    </>
  );
}