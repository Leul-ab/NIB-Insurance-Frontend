import React from 'react';
import { useNavigate } from 'react-router-dom';

const Hero: React.FC = () => {
  const navigate = useNavigate();
  return (
    <section className="hero-bg relative min-h-[500px] md:min-h-[600px] flex items-center">
      <div className="absolute inset-0 bg-gradient-to-r from-white/95 via-white/80 to-transparent"></div>
      <div className="relative w-full">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl py-12 md:py-0">
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold text-gray-900 mb-6 leading-tight">
              Protecting Your Future with
              <span className="text-primary"> Trusted Insurance</span>
            </h1>
            <p className="text-lg sm:text-xl text-gray-600 mb-8 leading-relaxed">
              For over 25 years, NIB Insurance has been Ethiopia's leading
              insurance provider, offering comprehensive coverage for
              individuals and businesses across the nation.
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <button className="bg-primary text-white px-8 py-4 rounded-button whitespace-nowrap text-lg font-semibold hover:bg-blue-700 transition-colors w-full sm:w-auto">
                Get Insurance Quote
              </button>
              <button
                onClick={() => navigate('/public-claim')}
                className="bg-amber-500 text-white px-8 py-4 rounded-button whitespace-nowrap text-lg font-semibold hover:bg-amber-600 transition-colors w-full sm:w-auto shadow-lg shadow-amber-200"
              >
                File a Claim
              </button>
              {/* <button className="border-2 border-primary text-primary px-8 py-4 rounded-button whitespace-nowrap text-lg font-semibold hover:bg-primary hover:text-white transition-colors w-full sm:w-auto">
                Find Nearest Branch
              </button> */}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;