import { CheckCircle2 } from 'lucide-react';

const Features = () => {
  const features = [
    "Small Batch Sizes for personalized attention",
    "Weekly Mock Tests to track progress",
    "Comprehensive Study Material provided",
    "Doubt Solving Sessions every weekend",
    "Regular Parent-Teacher Meetings",
    "Conceptual Learning over rote memorization",
    "Air-Conditioned & Modern Classrooms",
    "Career Guidance and Counseling"
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold text-gray-900 mb-4">Why Choose Khot Classes?</h1>
        <p className="text-lg text-gray-600">We provide an environment that fosters growth and excellence.</p>
      </div>

      <div className="bg-white p-8 rounded-xl shadow-sm border border-gray-100 max-w-4xl mx-auto">
        <div className="grid md:grid-cols-2 gap-6">
          {features.map((feature, idx) => (
            <div key={idx} className="flex items-start">
              <CheckCircle2 className="h-6 w-6 text-gray-600 mr-3 flex-shrink-0" />
              <span className="text-lg text-gray-700">{feature}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
export default Features;
