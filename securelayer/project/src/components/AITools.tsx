import React, { useState } from 'react';
import { Brain, MessageSquare, Search, FileText, Image, Code, Zap, ArrowRight, Sparkles } from 'lucide-react';

const AITools: React.FC = () => {
  const [activeDemo, setActiveDemo] = useState<string | null>(null);
  const [chatInput, setChatInput] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [codePrompt, setCodePrompt] = useState('');

  const aiTools = [
    {
      id: 'chat',
      icon: MessageSquare,
      title: 'AI Assistant',
      description: 'Intelligent chatbot powered by advanced natural language processing',
      color: 'from-blue-500 to-blue-600',
      bgColor: 'bg-blue-50',
      features: ['24/7 Support', 'Multi-language', 'Context Aware', 'Learning Capability']
    },
    {
      id: 'search',
      icon: Search,
      title: 'Smart Search',
      description: 'AI-enhanced search that understands context and intent',
      color: 'from-green-500 to-green-600',
      bgColor: 'bg-green-50',
      features: ['Semantic Search', 'Auto-complete', 'Personalized Results', 'Multi-source']
    },
    {
      id: 'content',
      icon: FileText,
      title: 'Content Generator',
      description: 'Generate high-quality content with AI assistance',
      color: 'from-purple-500 to-purple-600',
      bgColor: 'bg-purple-50',
      features: ['Blog Posts', 'Social Media', 'Email Copy', 'SEO Optimized']
    },
    {
      id: 'image',
      icon: Image,
      title: 'Image Analysis',
      description: 'Advanced computer vision for image recognition and analysis',
      color: 'from-pink-500 to-pink-600',
      bgColor: 'bg-pink-50',
      features: ['Object Detection', 'OCR', 'Quality Analysis', 'Auto-tagging']
    },
    {
      id: 'code',
      icon: Code,
      title: 'Code Assistant',
      description: 'AI-powered code generation and debugging assistance',
      color: 'from-orange-500 to-orange-600',
      bgColor: 'bg-orange-50',
      features: ['Code Generation', 'Bug Detection', 'Optimization', 'Documentation']
    },
    {
      id: 'analytics',
      icon: Brain,
      title: 'Predictive Analytics',
      description: 'Machine learning models for business insights and forecasting',
      color: 'from-teal-500 to-teal-600',
      bgColor: 'bg-teal-50',
      features: ['Trend Analysis', 'Forecasting', 'Risk Assessment', 'Decision Support']
    }
  ];

  const handleChatDemo = () => {
    if (chatInput.trim()) {
      setActiveDemo('chat-response');
      setTimeout(() => {
        setActiveDemo(null);
        setChatInput('');
      }, 3000);
    }
  };

  const handleSearchDemo = () => {
    if (searchQuery.trim()) {
      setActiveDemo('search-results');
      setTimeout(() => {
        setActiveDemo(null);
        setSearchQuery('');
      }, 3000);
    }
  };

  const handleCodeDemo = () => {
    if (codePrompt.trim()) {
      setActiveDemo('code-generated');
      setTimeout(() => {
        setActiveDemo(null);
        setCodePrompt('');
      }, 4000);
    }
  };

  return (
    <section id="ai-tools" className="py-20 bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="text-center mb-16">
          <div className="inline-flex items-center px-4 py-2 bg-blue-100 text-blue-600 rounded-full text-sm font-medium mb-6">
            <Sparkles className="w-4 h-4 mr-2" />
            AI-Powered Solutions
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-gray-900 mb-4">
            Smart <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">AI Tools</span>
          </h2>
          <p className="text-lg sm:text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
            Experience the power of artificial intelligence with our suite of intelligent tools 
            designed to enhance productivity and streamline workflows.
          </p>
        </div>

        {/* AI Tools Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 mb-16">
          {aiTools.map((tool) => (
            <div key={tool.id} className="bg-white rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-2 group">
              
              <div className={`w-12 h-12 rounded-lg bg-gradient-to-r ${tool.color} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                <tool.icon className="w-6 h-6 text-white" />
              </div>
              
              <h3 className="text-xl font-semibold text-gray-900 mb-2">
                {tool.title}
              </h3>
              
              <p className="text-gray-600 mb-4 leading-relaxed">
                {tool.description}
              </p>
              
              <div className="space-y-2 mb-6">
                {tool.features.map((feature, index) => (
                  <div key={index} className="flex items-center text-sm text-gray-600">
                    <div className="w-1.5 h-1.5 bg-blue-500 rounded-full mr-2" />
                    {feature}
                  </div>
                ))}
              </div>
              
              <button className={`w-full px-4 py-2 bg-gradient-to-r ${tool.color} hover:opacity-90 text-white font-medium rounded-lg transition-all duration-300 hover:scale-105 flex items-center justify-center`}>
                Try Now
                <ArrowRight className="ml-2 w-4 h-4" />
              </button>
            </div>
          ))}
        </div>

        {/* Interactive Demos */}
        <div className="grid lg:grid-cols-2 gap-8 mb-16">
          
          {/* AI Chat Demo */}
          <div className="bg-white rounded-2xl p-6 shadow-lg">
            <h3 className="text-xl font-semibold text-gray-900 mb-4 flex items-center">
              <MessageSquare className="w-5 h-5 mr-2 text-blue-600" />
              AI Chat Assistant Demo
            </h3>
            
            <div className="bg-gray-50 rounded-lg p-4 h-32 mb-4 overflow-y-auto">
              {activeDemo === 'chat-response' ? (
                <div className="flex items-start space-x-2">
                  <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center">
                    <Brain className="w-4 h-4 text-white" />
                  </div>
                  <div className="bg-blue-100 rounded-lg p-3 max-w-xs">
                    <p className="text-sm text-gray-800">
                      I understand your question about "{chatInput}". As an AI assistant, I can help you with various tasks including answering questions, providing recommendations, and assisting with problem-solving. How can I help you further?
                    </p>
                  </div>
                </div>
              ) : (
                <div className="text-gray-500 text-sm">
                  Type a message to see the AI assistant in action...
                </div>
              )}
            </div>
            
            <div className="flex space-x-2">
              <input
                type="text"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder="Ask me anything..."
                className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                onKeyPress={(e) => e.key === 'Enter' && handleChatDemo()}
              />
              <button
                onClick={handleChatDemo}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
              >
                Send
              </button>
            </div>
          </div>

          {/* Smart Search Demo */}
          <div className="bg-white rounded-2xl p-6 shadow-lg">
            <h3 className="text-xl font-semibold text-gray-900 mb-4 flex items-center">
              <Search className="w-5 h-5 mr-2 text-green-600" />
              Smart Search Demo
            </h3>
            
            <div className="bg-gray-50 rounded-lg p-4 h-32 mb-4 overflow-y-auto">
              {activeDemo === 'search-results' ? (
                <div className="space-y-2">
                  <div className="p-2 bg-white rounded border-l-4 border-green-500">
                    <div className="font-medium text-sm text-green-700">Best match for "{searchQuery}"</div>
                    <div className="text-xs text-gray-600">AI-powered result with 98% relevance</div>
                  </div>
                  <div className="p-2 bg-white rounded">
                    <div className="font-medium text-sm">Related: Advanced {searchQuery} techniques</div>
                    <div className="text-xs text-gray-600">Contextually relevant content</div>
                  </div>
                </div>
              ) : (
                <div className="text-gray-500 text-sm">
                  Enter a search query to see intelligent results...
                </div>
              )}
            </div>
            
            <div className="flex space-x-2">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search anything..."
                className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent text-sm"
                onKeyPress={(e) => e.key === 'Enter' && handleSearchDemo()}
              />
              <button
                onClick={handleSearchDemo}
                className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors"
              >
                Search
              </button>
            </div>
          </div>
        </div>

        {/* Code Assistant Demo */}
        <div className="bg-white rounded-2xl p-6 shadow-lg mb-16">
          <h3 className="text-xl font-semibold text-gray-900 mb-4 flex items-center">
            <Code className="w-5 h-5 mr-2 text-orange-600" />
            AI Code Assistant Demo
          </h3>
          
          <div className="grid lg:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Describe what you want to code:
              </label>
              <textarea
                value={codePrompt}
                onChange={(e) => setCodePrompt(e.target.value)}
                placeholder="e.g., Create a function to sort an array in JavaScript"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent text-sm h-24 resize-none"
              />
              <button
                onClick={handleCodeDemo}
                className="mt-2 px-4 py-2 bg-orange-600 hover:bg-orange-700 text-white rounded-lg transition-colors flex items-center"
              >
                Generate Code
                <Zap className="ml-2 w-4 h-4" />
              </button>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Generated Code:
              </label>
              <div className="bg-gray-900 rounded-lg p-4 h-32 overflow-y-auto">
                {activeDemo === 'code-generated' ? (
                  <pre className="text-green-400 text-xs">
{`function sortArray(arr) {
  // AI-generated solution for: ${codePrompt}
  return arr.sort((a, b) => a - b);
}

// Usage example:
const numbers = [3, 1, 4, 1, 5, 9];
console.log(sortArray(numbers)); // [1, 1, 3, 4, 5, 9]`}
                  </pre>
                ) : (
                  <div className="text-gray-500 text-sm">
                    Describe your coding need and watch AI generate the solution...
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Integration CTA */}
        <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl p-8 text-white text-center">
          <h3 className="text-2xl sm:text-3xl font-bold mb-4">
            Ready to Integrate AI into Your Workflow?
          </h3>
          <p className="text-blue-100 mb-6 max-w-2xl mx-auto">
            Transform your business with our comprehensive AI solutions. Custom integrations, 
            scalable APIs, and enterprise-grade support available.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button className="px-8 py-3 bg-white hover:bg-gray-100 text-blue-600 font-semibold rounded-full transition-all duration-300 hover:scale-105">
              Schedule Consultation
            </button>
            <button className="px-8 py-3 bg-white/20 hover:bg-white/30 text-white font-semibold rounded-full border border-white/30 transition-all duration-300 hover:scale-105">
              View Pricing
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default AITools;