const Faculty = () => {
  const faculty = [
    { name: "Mrs. Gouri Sachin Khot", subject: "Mathematics & Science", exp: "16 Years" }
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 bg-gray-50">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold text-gray-900 mb-4">Our Expert Faculty</h1>
        <p className="text-lg text-gray-600">Learn from the best educator with years of experience.</p>
      </div>

      <div className="max-w-sm mx-auto">
        {faculty.map((member, idx) => (
          <div key={idx} className="bg-white p-8 rounded-xl shadow-sm border border-gray-100 text-center hover:-translate-y-1 transition-transform">
            <div className="w-32 h-32 bg-gray-200 rounded-full mx-auto mb-6 flex items-center justify-center text-gray-500 font-bold text-3xl">
              {member.name.split(' ').map(n => n[0]).join('').substring(0, 2)}
            </div>
            <h3 className="text-2xl font-bold text-gray-900 mb-2">{member.name}</h3>
            <p className="text-primary font-semibold mb-3">{member.subject}</p>
            <p className="text-gray-500">Experience: {member.exp}</p>
          </div>
        ))}
      </div>
    </div>
  );
};
export default Faculty;
