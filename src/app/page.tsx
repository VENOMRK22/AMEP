import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { BuyServicesButton } from "@/components/BuyServicesButton";
import { Card, CardContent } from "@/components/ui/card";
import {
  ArrowRight,
  GraduationCap,
  Users,
  Award,
  BookOpen,
  CheckCircle,
  PlayCircle,
  Shield,
  Briefcase,
  Apple,
  Download,
  Mail,
  Phone,
  MapPin,
  Facebook,
  Twitter,
  Instagram,
  Linkedin
} from "lucide-react";

export default function Home() {
  return (
    <div className="min-h-screen bg-[#EFE8D8] text-[#214444] font-sans selection:bg-[#214444]/20">

      {/* Navigation */}
      <nav className="sticky top-0 z-50 w-full bg-[#EFE8D8]/80 backdrop-blur-md border-b border-[#214444]/10">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            {/* Logo Placeholder - replaced with actual Image if available */}
            <div className="relative w-20 h-20">
              <Image
                src="/assets/mastree-logo.png"
                alt="MASTREE Logo"
                fill
                className="object-contain mix-blend-multiply"
              />
            </div>
            <span className="text-xl font-bold tracking-tight">MASTREE</span>
          </div>
          <div className="hidden md:flex items-center gap-8 text-[#214444]">
            <Link href="#about" className="text-lg font-bold hover:text-[#214444]/70 transition-colors">About</Link>
            <Link href="#contact" className="text-lg font-bold hover:text-[#214444]/70 transition-colors">Contact</Link>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/login">
              <Button variant="outline" className="border-[#214444]/20 text-[#214444] hover:bg-[#214444]/5">Log In</Button>
            </Link>
            <BuyServicesButton />
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative pt-6 pb-10 overflow-hidden">
        <div className="container mx-auto px-4 flex flex-col lg:flex-row items-center gap-6 lg:gap-10">
          <div className="flex-1 space-y-6 text-center lg:text-left z-10">
            <h1 className="text-4xl lg:text-6xl font-bold tracking-tight leading-[1.1]">
              Master Your Future with <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#214444] to-teal-700">MASTREE.</span>
            </h1>
            <p className="text-xl text-[#214444]/80 max-w-2xl mx-auto lg:mx-0 leading-relaxed">
              Bridging the gap between Teachers, Parents, and Students with one unified platform. Plant the roots of knowledge today.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4">
              <Button size="lg" className="h-12 px-8 text-lg bg-[#214444] text-[#EFE8D8] hover:bg-[#214444]/90 rounded-full shadow-lg hover:shadow-xl transition-all">
                Get Started Free <ArrowRight className="ml-2 w-5 h-5" />
              </Button>
              <Button size="lg" variant="outline" className="h-12 px-8 text-lg border-[#214444]/20 text-[#214444] hover:bg-[#214444]/5 rounded-full">
                <PlayCircle className="mr-2 w-5 h-5" /> Request Demo
              </Button>
            </div>
          </div>

          {/* 3D Tree Illustration Placeholder */}
          <div className="flex-1 relative w-full max-w-lg lg:max-w-2xl aspect-square">
            <div className="absolute inset-0 bg-gradient-to-br from-teal-500/10 to-emerald-500/10 rounded-full blur-3xl animate-pulse"></div>
            {/* Using the logo as the main visual for now since it's a tree, effectively functioning as the illustration */}
            <div className="relative w-full h-full flex items-center justify-center p-0">
              <Image
                src="/assets/mastree-logo.png"
                alt="MASTREE Tree Illustration"
                width={800}
                height={800}
                className="object-contain hover:scale-105 transition-transform duration-700 mix-blend-multiply"
                priority
              />
            </div>
          </div>
        </div>
      </section>

      {/* Social Proof Strip */}
      <section className="py-8 bg-[#214444] text-[#EFE8D8]">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center divide-x divide-[#EFE8D8]/10">
            <CounterItem number="500+" label="Partner Colleges" />
            <CounterItem number="10,000+" label="Active Students" />
            <CounterItem number="98%" label="Parent Satisfaction" />
            <CounterItem number="1M+" label="Assignments Submitted" />
          </div>
        </div>
      </section>

      {/* About Us */}
      <section id="about" className="py-10 bg-white/40">
        <div className="container mx-auto px-4 flex flex-col md:flex-row items-center gap-10">
          <div className="flex-1 space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#214444]/5 text-[#214444] text-sm font-medium">
              <Award className="w-4 h-4" /> About Us
            </div>
            <h2 className="text-3xl font-bold">Rooted in Learning.</h2>
            <blockquote className="text-xl font-medium italic border-l-4 border-[#214444] pl-6 py-2">
              "At MASTREE, we believe education is a shared journey. We plant the roots of knowledge so students can grow tall and strong."
            </blockquote>
            <p className="text-base text-[#214444]/80 leading-relaxed">
              MASTREE was built to simplify communication and track real progress. We empower educators, engage parents, and inspire students to reach their full potential through a transparent, collaborative ecosystem.
            </p>
          </div>
          <div className="flex-1 relative h-[350px] w-full rounded-3xl overflow-hidden shadow-2xl">
            <Image
              src="/assets/classroom.png"
              alt="Diverse Classroom Environment"
              fill
              className="object-cover"
            />
          </div>
        </div>
      </section>

      {/* 3-Way Login Portal */}
      <section id="login" className="py-10">
        <div className="container mx-auto px-4 text-center space-y-8">
          <div className="space-y-3">
            <h2 className="text-3xl font-bold">Choose Your Path</h2>
            <p className="text-lg text-[#214444]/70 max-w-2xl mx-auto">Access your personalized dashboard based on your role.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto">
            <RoleCard
              title="Teachers"
              icon={Apple}
              description="Manage Classes & Grades"
              action="Teacher Portal"
              href="/dashboard"
            />
            <RoleCard
              title="Parents"
              icon={Shield}
              description="Track Progress & Pay Fees"
              action="Parent Portal"
              href="/dashboard"
            />
            <RoleCard
              title="Students"
              icon={GraduationCap}
              description="Access Lessons & Homework"
              action="Student Portal"
              href="/dashboard"
            />
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer id="contact" className="bg-[#214444] text-[#EFE8D8] pt-10 pb-6">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-12">
            <div className="space-y-6">
              <div className="flex items-center gap-2">
                <div className="relative w-20 h-20">
                  <Image src="/assets/mastree-logo.png" alt="Logo" fill className="object-contain mix-blend-multiply" />
                </div>
                <span className="text-xl font-bold">MASTREE</span>
              </div>
              <p className="text-[#EFE8D8]/70">
                Empowering the next generation of learners through technology and collaboration.
              </p>
              <div className="flex gap-4">
                <SocialIcon Icon={Facebook} />
                <SocialIcon Icon={Twitter} />
                <SocialIcon Icon={Instagram} />
                <SocialIcon Icon={Linkedin} />
              </div>
            </div>

            <div>
              <h3 className="font-bold text-lg mb-6">Quick Links</h3>
              <ul className="space-y-4 text-[#EFE8D8]/70">
                <li><Link href="#" className="hover:text-white transition-colors">About Us</Link></li>
                <li><Link href="#" className="hover:text-white transition-colors">Features</Link></li>
                <li><Link href="#" className="hover:text-white transition-colors">Pricing</Link></li>
                <li><Link href="#" className="hover:text-white transition-colors">Support</Link></li>
              </ul>
            </div>

            <div>
              <h3 className="font-bold text-lg mb-6">Contact Us</h3>
              <ul className="space-y-4 text-[#EFE8D8]/70">
                <li className="flex items-center gap-3"><Mail className="w-4 h-4" /> contact@mastree.com</li>
                <li className="flex items-center gap-3"><Phone className="w-4 h-4" /> +1 (555) 123-4567</li>
                <li className="flex items-center gap-3"><MapPin className="w-4 h-4" /> 123 Education Lane, Tech City</li>
              </ul>
            </div>

            <div>
              <h3 className="font-bold text-lg mb-6">Newsletter</h3>
              <p className="text-[#EFE8D8]/70 mb-4">Get study tips delivered to your inbox.</p>
              <div className="space-y-3">
                <div className="flex gap-2">
                  <input
                    type="email"
                    placeholder="Enter your email"
                    className="bg-[#EFE8D8]/10 border border-[#EFE8D8]/20 rounded-lg px-3 py-2 text-sm text-[#EFE8D8] placeholder:text-[#EFE8D8]/40 w-full focus:outline-none focus:border-[#EFE8D8]/50"
                  />
                  <Button size="icon" className="bg-[#EFE8D8] text-[#214444] hover:bg-[#EFE8D8]/90">
                    <ArrowRight className="w-4 h-4" />
                  </Button>
                </div>
              </div>

              <h3 className="font-bold text-lg mt-8 mb-4">Get the App</h3>
              <div className="space-y-3">
                <Button variant="outline" className="w-full bg-transparent border-[#EFE8D8]/30 text-[#EFE8D8] hover:bg-[#EFE8D8]/10 justify-start h-10 px-3">
                  <Download className="mr-2 w-4 h-4" /> App Store
                </Button>
                <Button variant="outline" className="w-full bg-transparent border-[#EFE8D8]/30 text-[#EFE8D8] hover:bg-[#EFE8D8]/10 justify-start h-10 px-3">
                  <PlayCircle className="mr-2 w-4 h-4" /> Google Play
                </Button>
              </div>
            </div>
          </div>

          <div className="border-t border-[#EFE8D8]/10 pt-8 flex flex-col md:flex-row justify-between items-center gap-4 text-sm text-[#EFE8D8]/50">
            <p>&copy; 2026 MASTREE Inc. All rights reserved.</p>
            <div className="flex gap-8">
              <Link href="#" className="hover:text-white">Privacy Policy</Link>
              <Link href="#" className="hover:text-white">Terms of Service</Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

function CounterItem({ number, label }: { number: string, label: string }) {
  return (
    <div className="space-y-2">
      <h3 className="text-4xl md:text-5xl font-bold tracking-tight">{number}</h3>
      <p className="text-[#EFE8D8]/70 font-medium uppercase tracking-wide text-sm">{label}</p>
    </div>
  )
}

function RoleCard({ title, icon: Icon, description, action, href }: any) {
  return (
    <Link href={href} className="group">
      <div className="h-full bg-[#EFE8D8] border border-[#214444]/10 rounded-3xl p-8 hover:shadow-xl hover:-translate-y-2 transition-all duration-300 flex flex-col items-center text-center relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-[#214444]/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>

        <div className="w-20 h-20 rounded-2xl bg-[#214444]/10 text-[#214444] flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
          <Icon className="w-10 h-10" />
        </div>

        <h3 className="text-2xl font-bold mb-3">{title}</h3>
        <p className="text-[#214444]/70 mb-8 flex-1">{description}</p>

        <Button className="w-full bg-[#214444] text-[#EFE8D8] group-hover:bg-[#214444]/90">
          {action} <ArrowRight className="ml-2 w-4 h-4" />
        </Button>
      </div>
    </Link>
  )
}

function SocialIcon({ Icon }: any) {
  return (
    <a href="#" className="w-10 h-10 rounded-full bg-[#EFE8D8]/10 flex items-center justify-center hover:bg-[#EFE8D8] hover:text-[#214444] transition-all">
      <Icon className="w-5 h-5" />
    </a>
  )
}
