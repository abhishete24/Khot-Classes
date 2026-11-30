import { CheckCircle2, BookOpen } from 'lucide-react';
import { Link } from 'react-router-dom';

const Subjects = () => {
  const subjects = [
    { 
      name: "Mathematics", 
      icon: "📐",
      pastelBg: "bg-pastel-sage",
      badge: "Pure & Applied Logic",
      desc: "Comprehensive coaching covering Algebra, Geometry, Arithmetic, Trigonometry, and Statistics with step-by-step problem-solving methods.",
      topics: ["Formula derivations and mental arithmetic", "Daily practice problem sets (DPPs)", "NCERT / State Board textbook alignment", "Speed & accuracy tips for exams"]
    },
    { 
      name: "Science", 
      icon: "🔬",
      pastelBg: "bg-pastel-peach",
      badge: "Physics, Chemistry & Biology",
      desc: "Intuitive conceptual learning covering Newton's Laws, Chemical Reactions, Electricity, Cellular Biology, and Environmental Science.",
      topics: ["Diagram-drawing practice and labeling drills", "Conceptual numerical solving for Physics", "Real-world scientific demonstrations", "Chapter-wise revision notes"]
    }
  ];

  return (
    <div className="min-h-screen bg-[#FAF7F2] py-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <span className="text-xs font-semibold uppercase tracking-wider text-primary bg-pastel-sage px-3 py-1 rounded-full border border-primary/10">
            Focused Specialization
          </span>
          <h1 className="text-3xl sm:text-4xl font-bold text-[#18221E] mt-4 mb-4">Core Subjects Taught</h1>
          <p className="text-base text-[#5A6C63]">
            We specialize exclusively in Mathematics and Science for 8th, 9th, and 10th standards to guarantee mastery.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-8">
          {subjects.map((sub, idx) => (
            <div key={idx} className="bg-white p-8 rounded-3xl border border-[#E8E2D5] shadow-xs flex flex-col justify-between hover:shadow-md transition-all">
              <div>
                <div className="flex items-center justify-between mb-6">
                  <div className={`w-14 h-14 ${sub.pastelBg} rounded-2xl flex items-center justify-center text-3xl shadow-2xs`}>
                    {sub.icon}
                  </div>
                  <span className="text-xs font-semibold px-3 py-1 rounded-full bg-[#FAF7F2] text-[#556960] border border-[#ECE6DB]">
                    {sub.badge}
                  </span>
                </div>

                <h3 className="text-2xl font-bold text-[#18221E] mb-3">{sub.name}</h3>
                <p className="text-sm text-[#5A6C63] leading-relaxed mb-6">{sub.desc}</p>

                <div className="space-y-2.5 pt-4 border-t border-[#F2ECE1]">
                  {sub.topics.map((t, tIdx) => (
                    <div key={tIdx} className="flex items-center gap-2.5 text-xs text-[#3E4F46]">
                      <CheckCircle2 className="h-4 w-4 text-primary shrink-0" />
                      <span>{t}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-8 pt-6 border-t border-[#F2ECE1]">
                <Link
                  to="/courses"
                  className="w-full inline-flex items-center justify-center py-3 rounded-xl bg-pastel-sand hover:bg-[#EADFCB] text-primary font-semibold text-xs transition-colors"
                >
                  View Standards Offering {sub.name}
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Subjects;
