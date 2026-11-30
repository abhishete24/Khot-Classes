import { Link } from 'react-router-dom';
import { BookOpen, Users, Trophy, Target, ArrowRight, CheckCircle2, Sparkles, Compass } from 'lucide-react';

const Home = () => {
  return (
    <div className="flex flex-col min-h-screen bg-[#FAF7F2]">
      {/* Hero Section */}
      <section className="relative overflow-hidden pt-12 pb-20 lg:pt-20 lg:pb-32">
        {/* Subtle Warm Pastel Background Blooms */}
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-[#E7EFEA] rounded-full blur-3xl opacity-70 -z-10 pointer-events-none"></div>
        <div className="absolute top-12 right-1/4 w-96 h-96 bg-[#FCECE5] rounded-full blur-3xl opacity-60 -z-10 pointer-events-none"></div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto">
            {/* Pill badge */}
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-pastel-sage text-primary text-xs font-semibold tracking-wide uppercase mb-6 border border-primary/10">
              <Sparkles className="w-3.5 h-3.5 text-secondary" />
              <span>Admissions Open for 2026–27</span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-[#18221E] mb-6 leading-[1.15]">
              Clarity over rote learning. <br />
              <span className="text-secondary font-semibold">Excellence in every concept.</span>
            </h1>

            <p className="text-lg sm:text-xl text-[#52635B] mb-10 leading-relaxed font-normal">
              Specialized coaching for <span className="font-semibold text-primary">8th, 9th, and 10th standard</span> students in Mathematics and Science. Guided by veteran mentorship to secure top board results.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              <Link 
                to="/courses" 
                className="w-full sm:w-auto bg-primary hover:bg-primary-dark text-white px-8 py-3.5 rounded-xl font-medium text-base transition-all duration-200 shadow-sm hover:shadow flex items-center justify-center gap-2"
              >
                Explore Courses <ArrowRight className="h-4 w-4" />
              </Link>
              <Link 
                to="/contact" 
                className="w-full sm:w-auto bg-white hover:bg-pastel-sand text-primary border border-[#E3DCCE] px-8 py-3.5 rounded-xl font-medium text-base transition-all duration-200 shadow-2xs"
              >
                Inquire & Visit Us
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Intro Stats */}
      <section className="py-10 bg-white border-y border-[#ECE6DB]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 lg:gap-8">
            {[
              { icon: Users, label: "Guided Students", value: "500+", pastelBg: "bg-pastel-sage", iconColor: "text-primary" },
              { icon: Trophy, label: "Top Percentiles", value: "95%+", pastelBg: "bg-pastel-peach", iconColor: "text-secondary" },
              { icon: BookOpen, label: "Core Subjects", value: "Maths & Sci", pastelBg: "bg-pastel-butter", iconColor: "text-amber-800" },
              { icon: Target, label: "Teaching Legacy", value: "16+ Yrs", pastelBg: "bg-pastel-lavender", iconColor: "text-indigo-900" },
            ].map((stat, idx) => (
              <div key={idx} className="flex flex-col items-center p-6 rounded-2xl bg-[#FAF7F2] border border-[#ECE6DB]/80 transition-all hover:bg-white hover:shadow-sm">
                <div className={`p-3 rounded-xl ${stat.pastelBg} ${stat.iconColor} mb-3.5`}>
                  <stat.icon className="h-6 w-6" />
                </div>
                <div className="text-2xl lg:text-3xl font-bold text-[#18221E] mb-1">{stat.value}</div>
                <div className="text-xs uppercase tracking-wider text-[#687870] font-medium">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Standards/Courses */}
      <section className="py-20 lg:py-28">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <span className="text-xs font-semibold uppercase tracking-wider text-secondary bg-pastel-peach px-3 py-1 rounded-full border border-secondary/15">
              Structured Curriculum
            </span>
            <h2 className="text-3xl sm:text-4xl font-bold text-[#18221E] mt-4 mb-4">Our Focused Classes</h2>
            <p className="text-base sm:text-lg text-[#5A6C63]">
              Targeted academic rigor designed specifically for middle and high school students to build long-lasting analytical clarity.
            </p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8">
            {[
              { 
                std: "8th Standard", 
                grade: "VIII",
                tag: "Foundation Phase",
                desc: "Focus on conceptual fundamentals in Mathematics and fundamental Science principles to ease the transition into high school.",
                badgeBg: "bg-pastel-sage text-primary",
                accentBorder: "border-primary/20",
                buttonHover: "hover:bg-pastel-sage"
              },
              { 
                std: "9th Standard", 
                grade: "IX",
                tag: "Bridge Year",
                desc: "Rigorous analytical problem-solving and deeper scientific enquiry designed to act as an unshakeable stepping stone for Board exams.",
                badgeBg: "bg-pastel-peach text-secondary-dark",
                accentBorder: "border-secondary/20",
                buttonHover: "hover:bg-pastel-peach"
              },
              { 
                std: "10th Standard", 
                grade: "X",
                tag: "Board Mastery",
                desc: "Thorough syllabus coverage, regular chapter-wise test series, past paper breakdowns, and personalized doubt resolution.",
                badgeBg: "bg-pastel-butter text-amber-900",
                accentBorder: "border-amber-400/30",
                buttonHover: "hover:bg-pastel-butter"
              },
            ].map((course, idx) => (
              <div 
                key={idx} 
                className="bg-white border border-[#E8E2D5] rounded-3xl p-8 flex flex-col justify-between shadow-xs hover:shadow-md hover:-translate-y-1 transition-all duration-300"
              >
                <div>
                  <div className="flex items-center justify-between mb-6">
                    <span className={`text-xs font-semibold px-3 py-1 rounded-full ${course.badgeBg}`}>
                      {course.tag}
                    </span>
                    <span className="text-sm font-bold text-[#8C9A92] tracking-wider">{course.grade}</span>
                  </div>
                  
                  <h3 className="text-2xl font-bold text-[#18221E] mb-3">{course.std}</h3>
                  <p className="text-[#5A6C63] text-sm leading-relaxed mb-6">{course.desc}</p>
                </div>

                <div className="pt-6 border-t border-[#F2ECE1]">
                  <Link 
                    to="/courses" 
                    className={`inline-flex items-center justify-between w-full text-sm font-semibold text-primary py-2.5 px-4 rounded-xl ${course.buttonHover} transition-colors`}
                  >
                    <span>View Curriculum Details</span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Subjects Section */}
      <section className="py-20 bg-white border-y border-[#ECE6DB]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-6 space-y-6">
              <span className="text-xs font-semibold uppercase tracking-wider text-primary bg-pastel-sage px-3 py-1 rounded-full border border-primary/15">
                Specialized Subject Mastery
              </span>
              <h2 className="text-3xl sm:text-4xl font-bold text-[#18221E] leading-tight">
                Only Maths & Science. <br />
                Taught with Complete Dedication.
              </h2>
              <p className="text-base text-[#5A6C63] leading-relaxed">
                We believe in doing fewer things exceptionally well. Rather than spreading thin across every subject, our institute dedicates 100% focus and expertise to the two most demanding subjects.
              </p>

              <div className="space-y-3.5 pt-2">
                {[
                  "Step-by-step mathematical logic and daily practice sets",
                  "Diagrammatic and conceptual clarity in physics, chemistry & biology",
                  "Periodic mock tests simulating actual Board exam conditions",
                  "One-on-one mentorship for difficult topics"
                ].map((item, idx) => (
                  <div key={idx} className="flex items-start gap-3">
                    <div className="p-1 rounded-full bg-pastel-sage text-primary mt-0.5 shrink-0">
                      <CheckCircle2 className="h-4 w-4" />
                    </div>
                    <span className="text-sm font-medium text-[#2E3B35]">{item}</span>
                  </div>
                ))}
              </div>

              <div className="pt-4">
                <Link 
                  to="/subjects" 
                  className="inline-flex items-center gap-2 text-sm font-semibold text-primary hover:text-primary-dark hover:underline"
                >
                  Explore Subject Details &rarr;
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6 grid sm:grid-cols-2 gap-5">
              <div className="bg-[#FAF7F2] p-8 rounded-3xl border border-[#E8E2D5] flex flex-col justify-between hover:bg-white hover:shadow-sm transition-all">
                <div className="w-14 h-14 rounded-2xl bg-pastel-sage flex items-center justify-center text-3xl mb-6">
                  📐
                </div>
                <div>
                  <h4 className="text-xl font-bold text-[#18221E] mb-2">Mathematics</h4>
                  <p className="text-xs text-[#5E7067] leading-relaxed">
                    Algebra, Geometry, Trigonometry, and Arithmetic problem sets simplified with intuitive mental models.
                  </p>
                </div>
              </div>

              <div className="bg-[#FAF7F2] p-8 rounded-3xl border border-[#E8E2D5] flex flex-col justify-between hover:bg-white hover:shadow-sm transition-all">
                <div className="w-14 h-14 rounded-2xl bg-pastel-peach flex items-center justify-center text-3xl mb-6">
                  🔬
                </div>
                <div>
                  <h4 className="text-xl font-bold text-[#18221E] mb-2">Science</h4>
                  <p className="text-xs text-[#5E7067] leading-relaxed">
                    Laws of Motion, Chemical Reactions, Biological Systems, and Scientific Reasoning explained clearly.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 lg:py-24 bg-[#FAF7F2]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-primary text-white rounded-3xl p-10 sm:p-14 text-center relative overflow-hidden shadow-lg">
            {/* Subtle pastel accent circles in background */}
            <div className="absolute top-0 right-0 w-80 h-80 bg-white/5 rounded-full blur-2xl pointer-events-none"></div>
            <div className="absolute bottom-0 left-0 w-80 h-80 bg-secondary/15 rounded-full blur-2xl pointer-events-none"></div>

            <h2 className="text-3xl sm:text-4xl font-bold mb-4 tracking-tight text-white">
              Ready to Strengthen Your Academic Core?
            </h2>
            <p className="text-base sm:text-lg text-white/80 max-w-2xl mx-auto mb-8 font-normal leading-relaxed">
              Enroll today to experience focused coaching tailored for high academic achievement. View marks, announcements, and track your dues directly online.
            </p>
            <div className="flex flex-col sm:flex-row justify-center gap-4">
              <Link 
                to="/login" 
                className="bg-white text-primary hover:bg-pastel-sand px-8 py-3.5 rounded-xl font-semibold text-base transition-colors shadow-sm"
              >
                Access Student Portal
              </Link>
              <Link 
                to="/courses/enroll" 
                className="bg-secondary hover:bg-secondary-dark text-white px-8 py-3.5 rounded-xl font-semibold text-base transition-colors shadow-sm"
              >
                Enroll for Admission
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
