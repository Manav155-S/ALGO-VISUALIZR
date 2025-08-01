import { Link } from "react-router-dom";
import { useState, useEffect } from "react";

export default function Home() {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    setIsVisible(true);
  }, []);

  const features = [
    {
      icon: "🎞️",
      title: "Real-time Animations",
      description: "Watch algorithms come to life with smooth, interactive visualizations"
    },
    {
      icon: "🧠",
      title: "Smart Coaching",
      description: "Get intelligent hints and guidance tailored to your learning pace"
    },
    {
      icon: "🔥",
      title: "Emotion Tracking",
      description: "Visualize algorithm complexity and performance stress in real-time"
    },
    {
      icon: "🚩",
      title: "Code Analysis",
      description: "Detect code smells and complexity issues automatically"
    },
    {
      icon: "🌍",
      title: "Real-world Context",
      description: "Understand algorithms through familiar metaphors and scenarios"
    }
  ];

  const modules = [
    { 
      name: "Sorting", 
      path: "/sorting", 
      emoji: "↕️",
      description: "Bubble, Quick, Merge & more",
      gradient: "from-blue-500 to-purple-600"
    },
    { 
      name: "Graphs", 
      path: "/graphs", 
      emoji: "🗺️",
      description: "BFS, DFS, Dijkstra's",
      gradient: "from-green-500 to-teal-600"
    },
    { 
      name: "Trees", 
      path: "/trees", 
      emoji: "🌳",
      description: "BST, AVL, Red-Black",
      gradient: "from-orange-500 to-red-600"
    },
    { 
      name: "DP", 
      path: "/dp", 
      emoji: "🧠",
      description: "Knapsack, LCS, Fibonacci",
      gradient: "from-purple-500 to-pink-600"
    },
  ];

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
      {/* Hero Section */}
      <section className="relative px-6 py-16 max-w-6xl mx-auto text-center overflow-hidden">
        <div className={`transform transition-all duration-1000 ${isVisible ? 'translate-y-0 opacity-100' : 'translate-y-10 opacity-0'}`}>
          <div className="inline-block p-2 bg-blue-100 rounded-full mb-6">
            <div className="bg-white rounded-full p-3">
              <span className="text-2xl">⚡</span>
            </div>
          </div>
          
          <h1 className="text-5xl sm:text-6xl lg:text-7xl font-black bg-gradient-to-r from-blue-600 via-purple-600 to-blue-800 bg-clip-text text-transparent mb-6 leading-tight">
            Master DSA
            <br />
            <span className="text-4xl sm:text-5xl lg:text-6xl">Visually</span>
          </h1>
          <p className="text-xl font-semibold text-blue-800 mb-4">
  Built by <span className="underline">Manav Saini</span>
</p>

          
          <p className="text-xl sm:text-2xl text-gray-600 max-w-3xl mx-auto mb-8 leading-relaxed">
            Transform your algorithm learning with <strong>real-time animations</strong>, 
            <strong> intelligent coaching</strong>, and <strong>intuitive visualizations</strong>
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-12">
            <Link
              to="/sorting"
              className="group relative px-8 py-4 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-2xl text-lg font-bold hover:shadow-xl hover:scale-105 transition-all duration-300 overflow-hidden"
            >
              <span className="relative z-10">Start Visualizing</span>
              <div className="absolute inset-0 bg-gradient-to-r from-purple-600 to-blue-600 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
            </Link>
            
            
          </div>
        </div>

        {/* Floating Animation Elements */}
        <div className="absolute top-20 left-10 w-20 h-20 bg-blue-200 rounded-full opacity-20 animate-bounce" style={{animationDelay: '0s'}}></div>
        <div className="absolute top-40 right-20 w-16 h-16 bg-purple-200 rounded-full opacity-20 animate-bounce" style={{animationDelay: '2s'}}></div>
        <div className="absolute bottom-20 left-20 w-12 h-12 bg-pink-200 rounded-full opacity-20 animate-bounce" style={{animationDelay: '4s'}}></div>
      </section>

      {/* Features Section */}
      <section className="px-6 py-16 bg-white">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">
              Why Choose AlgoVisualizer?
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Experience the future of algorithm learning with our cutting-edge features
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <div 
                key={feature.title}
                className="group p-6 rounded-2xl border border-gray-100 hover:border-blue-200 hover:shadow-lg transition-all duration-300 bg-gradient-to-br from-white to-gray-50"
                style={{
                  animationDelay: `${index * 0.1}s`
                }}
              >
                <div className="text-3xl mb-4 group-hover:scale-110 transition-transform duration-300">
                  {feature.icon}
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">
                  {feature.title}
                </h3>
                <p className="text-gray-600 leading-relaxed">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Modules Section */}
      <section className="px-6 py-16 bg-gradient-to-br from-gray-50 to-blue-50">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">
              Visual Learning Modules
            </h2>
            <p className="text-xl text-gray-600">
              Choose your algorithm adventure
            </p>
          </div>
          
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {modules.map((module, index) => (
              <Link
                key={module.name}
                to={module.path}
                className="group block relative overflow-hidden rounded-3xl shadow-lg hover:shadow-2xl transition-all duration-500 hover:scale-105"
                style={{
                  animationDelay: `${index * 0.1}s`
                }}
              >
                <div className={`absolute inset-0 bg-gradient-to-br ${module.gradient} opacity-90 group-hover:opacity-100 transition-opacity duration-300`}></div>
                
                <div className="relative z-10 p-8 text-center text-white">
                  <div className="text-5xl mb-4 group-hover:scale-110 transition-transform duration-300">
                    {module.emoji}
                  </div>
                  <h3 className="text-xl font-bold mb-2">
                    {module.name}
                  </h3>
                  <p className="text-sm opacity-90 mb-4">
                    {module.description}
                  </p>
                  <div className="inline-flex items-center text-sm font-semibold group-hover:translate-x-1 transition-transform duration-300">
                    Explore
                    <span className="ml-1">→</span>
                  </div>
                </div>
                
                {/* Hover overlay */}
                <div className="absolute inset-0 bg-white opacity-0 group-hover:opacity-10 transition-opacity duration-300"></div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Stats/Trust Section */}
      <section className="px-6 py-16 bg-white">
        <div className="max-w-4xl mx-auto text-center">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {[
              { number: "10K+", label: "Students Learning" },
              { number: "25+", label: "Algorithms Covered" },
              { number: "98%", label: "Success Rate" },
              { number: "4.9★", label: "User Rating" }
            ].map((stat, index) => (
              <div key={stat.label} className="text-center">
                <div className="text-3xl sm:text-4xl font-black text-blue-600 mb-2">
                  {stat.number}
                </div>
                <div className="text-gray-600 font-medium">
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
} 
