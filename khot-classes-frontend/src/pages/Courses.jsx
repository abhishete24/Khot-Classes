import { useNavigate } from 'react-router-dom';
import { CheckCircle2, ArrowRight, Sparkles } from 'lucide-react';

const Courses = () => {
  const navigate = useNavigate();
  const courses = [
    { 
      std: "8th Standard", 
      tag: "Foundation Batch",
      desc: "Develop strong analytical logic in Mathematics and scientific reasoning to build a rock-solid bridge for high school.", 
      price: "₹9,000",
      singlePrice: "₹4,500",
      period: "per academic year",
      badge: "bg-pastel-sage text-primary",
      features: ["Full Maths syllabus coverage", "Fundamental Science concepts", "Weekly doubt clearance", "Monthly assessment reports"]
    },
    { 
      std: "9th Standard", 
      tag: "Preparatory Bridge",
      desc: "Advanced problem solving and high-weightage topics directly designed to pave the way for 10th Board success.", 
      price: "₹14,000",
      singlePrice: "₹7,000",
      period: "per academic year",
      badge: "bg-pastel-peach text-secondary-dark",
      features: ["In-depth theorem proofs & geometry", "Physics & Chemistry numericals", "Term exam revision workshops", "Performance tracking portal"]
    },
    { 
      std: "10th Standard", 
      tag: "Board Mastery",
      desc: "Intensive Board exam preparation with past-paper drill, time management techniques, and complete question bank mastery.", 
      price: "₹14,000",
      singlePrice: "₹7,000",
      period: "per academic year",
      badge: "bg-pastel-butter text-amber-900",
      features: ["Complete Board curriculum", "10+ Full-length Mock Prelims", "Individual paper correction", "Personalized exam strategy"]
    },
  ];

  return (
    <div className="min-h-screen bg-[#FAF7F2] py-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <span className="text-xs font-semibold uppercase tracking-wider text-primary bg-pastel-sage px-3 py-1 rounded-full border border-primary/10">
            Admissions 2026–27
          </span>
          <h1 className="text-3xl sm:text-4xl font-bold text-[#18221E] mt-4 mb-4">Academic Programs & Fees</h1>
          <p className="text-base text-[#5A6C63]">
            Dedicated coaching in Mathematics & Science for students from 8th to 10th standard. 
            Flexible subject enrollment: choose both subjects or pick a single subject at exactly 50% fee.
          </p>
        </div>
        
        <div className="grid md:grid-cols-3 gap-8">
          {courses.map((course, idx) => (
            <div 
              key={idx} 
              className="bg-white rounded-3xl p-8 border border-[#E8E2D5] shadow-xs hover:shadow-md hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-5">
                  <span className={`text-xs font-semibold px-3 py-1 rounded-full ${course.badge}`}>
                    {course.tag}
                  </span>
                </div>
                
                <h2 className="text-2xl font-bold text-[#18221E] mb-3">{course.std}</h2>
                <p className="text-[#5A6C63] text-sm leading-relaxed mb-6">{course.desc}</p>
                
                {/* Dynamic Dual-Pricing Card */}
                <div className="mb-6 p-4 rounded-2xl bg-[#FAF7F2] border border-[#ECE6DB] space-y-2.5">
                  <div>
                    <div className="flex items-baseline justify-between">
                      <span className="text-2xl font-extrabold text-primary">{course.price}</span>
                      <span className="text-xs font-semibold px-2 py-0.5 rounded-md bg-pastel-sage text-primary">Both Subjects</span>
                    </div>
                    <div className="text-[11px] text-[#7A8C82]">Mathematics & Science ({course.period})</div>
                  </div>

                  <div className="pt-2 border-t border-[#EBE3D5] flex items-baseline justify-between">
                    <div>
                      <span className="text-lg font-bold text-[#2A3B33]">{course.singlePrice}</span>
                      <span className="text-[11px] text-[#7A8C82] ml-1">/ year</span>
                    </div>
                    <span className="text-xs font-semibold px-2 py-0.5 rounded-md bg-pastel-peach text-secondary-dark">Single Subject (50% Fee)</span>
                  </div>
                </div>

                <div className="space-y-3 mb-8">
                  {course.features.map((feat, fIdx) => (
                    <div key={fIdx} className="flex items-start gap-2.5 text-xs text-[#3E4F46]">
                      <CheckCircle2 className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                      <span>{feat}</span>
                    </div>
                  ))}
                </div>
              </div>

              <button 
                onClick={() => navigate(`/enroll?course=${encodeURIComponent(course.std)}`)}
                className="w-full bg-primary hover:bg-primary-dark text-white py-3.5 rounded-xl font-semibold text-sm transition-all shadow-xs flex items-center justify-center gap-2"
              >
                <span>Enroll in {course.std}</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Courses;
