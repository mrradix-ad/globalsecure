import React, { useState, useEffect } from "react";
import { Search, X, Clock, Zap, FileText, User, Tag } from "lucide-react";
import { appDataFirestoreService } from "../services/appDataFirestoreService";
import { useAuth } from "../contexts/AuthContext";

interface SearchResult {
  id: string;
  title: string;
  description: string;
  category: string;
  url: string;
  relevance: number;
}

interface SearchModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const SearchModal: React.FC<SearchModalProps> = ({ isOpen, onClose }) => {
  const { user } = useAuth();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(-1);

  const searchData: SearchResult[] = [
    {
      id: "1",
      title: "AI & Machine Learning Services",
      description:
        "Custom AI solutions, predictive analytics, and machine learning model development.",
      category: "Services",
      url: "#services",
      relevance: 95,
    },
    {
      id: "2",
      title: "Web Development Solutions",
      description:
        "Modern, responsive websites and web applications using React, Next.js, and more.",
      category: "Services",
      url: "#services",
      relevance: 90,
    },
    {
      id: "3",
      title: "About LayerTech",
      description:
        "Learn about our company, mission, and the expert team behind our innovations.",
      category: "Company",
      url: "#about",
      relevance: 85,
    },
    {
      id: "4",
      title: "AI-Powered Customer Analytics Project",
      description:
        "Machine learning platform analyzing customer behavior with 94% accuracy.",
      category: "Portfolio",
      url: "#portfolio",
      relevance: 88,
    },
    {
      id: "5",
      title: "Contact Information",
      description:
        "Get in touch with our team via email, phone, or visit our office.",
      category: "Contact",
      url: "#contact",
      relevance: 80,
    },
    {
      id: "6",
      title: "The Future of AI in Business",
      description:
        "Latest insights on how artificial intelligence is reshaping business operations.",
      category: "Blog",
      url: "#blog",
      relevance: 92,
    },
    {
      id: "7",
      title: "Smart Search AI Tool",
      description:
        "AI-enhanced search that understands context and intent for better results.",
      category: "AI Tools",
      url: "#ai-tools",
      relevance: 89,
    },
    {
      id: "8",
      title: "Data Analytics Services",
      description:
        "Turn your data into actionable insights with advanced analytics and visualization.",
      category: "Services",
      url: "#services",
      relevance: 87,
    },
  ];

  useEffect(() => {
    // Load recent searches from Firestore
    const loadRecentSearches = async () => {
      if (!user?.uid) {
        return; // Don't load searches for non-authenticated users
      }

      try {
        const result = await appDataFirestoreService.getRecentSearches();
        if (result.success && result.data) {
          setRecentSearches(result.data);
        }
      } catch (error) {
        console.error("Error loading recent searches:", error);
      }
    };

    loadRecentSearches();
  }, [user]);

  useEffect(() => {
    if (!isOpen) {
      setQuery("");
      setResults([]);
      setSelectedIndex(-1);
    }
  }, [isOpen]);

  useEffect(() => {
    if (query.length >= 2) {
      setIsSearching(true);

      // Simulate search delay for AI processing
      const searchTimeout = setTimeout(() => {
        const filteredResults = searchData
          .filter(
            (item) =>
              item.title.toLowerCase().includes(query.toLowerCase()) ||
              item.description.toLowerCase().includes(query.toLowerCase()) ||
              item.category.toLowerCase().includes(query.toLowerCase())
          )
          .sort((a, b) => {
            // AI-powered relevance scoring
            const aScore = calculateRelevanceScore(a, query);
            const bScore = calculateRelevanceScore(b, query);
            return bScore - aScore;
          })
          .slice(0, 8);

        setResults(filteredResults);
        setIsSearching(false);
        setSelectedIndex(-1);
      }, 300);

      return () => clearTimeout(searchTimeout);
    } else {
      setResults([]);
      setIsSearching(false);
    }
  }, [query]);

  const calculateRelevanceScore = (
    item: SearchResult,
    searchQuery: string
  ): number => {
    let score = item.relevance;
    const lowerQuery = searchQuery.toLowerCase();
    const lowerTitle = item.title.toLowerCase();
    const lowerDescription = item.description.toLowerCase();

    // Boost score for exact title matches
    if (lowerTitle.includes(lowerQuery)) {
      score += 20;
    }

    // Boost score for beginning of title matches
    if (lowerTitle.startsWith(lowerQuery)) {
      score += 15;
    }

    // Boost score for description matches
    if (lowerDescription.includes(lowerQuery)) {
      score += 10;
    }

    return score;
  };

  const handleSearch = async (searchQuery: string) => {
    if (searchQuery.trim()) {
      // Add to recent searches
      const updatedRecentSearches = [
        searchQuery,
        ...recentSearches.filter((s) => s !== searchQuery),
      ].slice(0, 5);

      setRecentSearches(updatedRecentSearches);

      // Save to Firestore if user is authenticated
      if (user?.uid) {
        try {
          await appDataFirestoreService.addRecentSearch(searchQuery);
        } catch (error) {
          console.error("Error saving recent search:", error);
        }
      }

      setQuery(searchQuery);
    }
  };

  const handleResultClick = (result: SearchResult) => {
    handleSearch(query);

    // Navigate to result
    const element = document.querySelector(result.url);
    if (element) {
      element.scrollIntoView({ behavior: "smooth" });
    }

    onClose();
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (results.length === 0) return;

    switch (e.key) {
      case "ArrowDown":
        e.preventDefault();
        setSelectedIndex((prev) =>
          prev < results.length - 1 ? prev + 1 : prev
        );
        break;
      case "ArrowUp":
        e.preventDefault();
        setSelectedIndex((prev) => (prev > 0 ? prev - 1 : -1));
        break;
      case "Enter":
        e.preventDefault();
        if (selectedIndex >= 0 && selectedIndex < results.length) {
          handleResultClick(results[selectedIndex]);
        }
        break;
      case "Escape":
        onClose();
        break;
    }
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case "Services":
        return <Zap className="w-4 h-4" />;
      case "Blog":
        return <FileText className="w-4 h-4" />;
      case "Company":
        return <User className="w-4 h-4" />;
      default:
        return <Tag className="w-4 h-4" />;
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm">
      <div className="flex items-start justify-center min-h-screen pt-20 px-4">
        <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[70vh] overflow-hidden">
          {/* Search Header */}
          <div className="flex items-center p-6 border-b border-gray-200">
            <Search className="w-5 h-5 text-gray-400 mr-3" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Search everything..."
              className="flex-1 text-lg outline-none"
              autoFocus
            />
            {query && (
              <button
                onClick={() => setQuery("")}
                className="p-1 hover:bg-gray-100 rounded-full transition-colors mr-2"
              >
                <X className="w-4 h-4 text-gray-400" />
              </button>
            )}
            <button
              onClick={onClose}
              className="p-1 hover:bg-gray-100 rounded-full transition-colors"
            >
              <X className="w-5 h-5 text-gray-400" />
            </button>
          </div>

          {/* Search Content */}
          <div className="max-h-96 overflow-y-auto">
            {/* Loading State */}
            {isSearching && (
              <div className="p-6 text-center">
                <div className="inline-flex items-center space-x-2 text-gray-600">
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600" />
                  <span>AI is searching...</span>
                </div>
              </div>
            )}

            {/* Search Results */}
            {!isSearching && results.length > 0 && (
              <div className="p-4">
                <div className="text-sm text-gray-600 mb-4">
                  Found {results.length} results for "{query}"
                </div>
                <div className="space-y-2">
                  {results.map((result, index) => (
                    <button
                      key={result.id}
                      onClick={() => handleResultClick(result)}
                      className={`w-full text-left p-4 rounded-xl transition-colors ${
                        index === selectedIndex
                          ? "bg-blue-50 border-blue-200"
                          : "hover:bg-gray-50"
                      }`}
                    >
                      <div className="flex items-start space-x-3">
                        <div
                          className={`p-2 rounded-lg ${
                            index === selectedIndex
                              ? "bg-blue-100"
                              : "bg-gray-100"
                          }`}
                        >
                          {getCategoryIcon(result.category)}
                        </div>
                        <div className="flex-1 min-w-0">
                          <h3 className="font-medium text-gray-900 mb-1">
                            {result.title}
                          </h3>
                          <p className="text-sm text-gray-600 line-clamp-2">
                            {result.description}
                          </p>
                          <div className="flex items-center space-x-2 mt-2">
                            <span className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded-full">
                              {result.category}
                            </span>
                            <span className="text-xs text-gray-500">
                              {result.relevance}% match
                            </span>
                          </div>
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* No Results */}
            {!isSearching && query.length >= 2 && results.length === 0 && (
              <div className="p-8 text-center">
                <Search className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  No results found
                </h3>
                <p className="text-gray-600">
                  Try searching with different keywords or check our recent
                  searches below.
                </p>
              </div>
            )}

            {/* Recent Searches */}
            {query.length === 0 && recentSearches.length > 0 && (
              <div className="p-4">
                <h3 className="text-sm font-medium text-gray-900 mb-3 flex items-center">
                  <Clock className="w-4 h-4 mr-2" />
                  Recent Searches
                </h3>
                <div className="space-y-2">
                  {recentSearches.map((search, index) => (
                    <button
                      key={index}
                      onClick={() => handleSearch(search)}
                      className="w-full text-left px-3 py-2 text-gray-700 hover:bg-gray-50 rounded-lg transition-colors"
                    >
                      {search}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Empty State */}
            {query.length === 0 && recentSearches.length === 0 && (
              <div className="p-8 text-center">
                <Search className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  Search LayerTech
                </h3>
                <p className="text-gray-600">
                  Find services, portfolio items, blog posts, and more using our
                  AI-powered search.
                </p>
              </div>
            )}
          </div>

          {/* Search Footer */}
          <div className="border-t border-gray-200 px-4 py-3">
            <div className="flex items-center justify-between text-xs text-gray-500">
              <span>Powered by AI • Contextual Search</span>
              <div className="flex items-center space-x-4">
                <span>↑↓ Navigate</span>
                <span>↵ Select</span>
                <span>Esc Close</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SearchModal;
