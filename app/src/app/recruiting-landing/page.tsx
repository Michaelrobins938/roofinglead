import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Forsythe Recruiting Ad',
  description: 'Join Forsythe Publishing & Marketing - Commission-only, Weekly payouts, DFW + Remote',
};

export default function RecruitingLandingPage() {
  return (
    <div className="min-h-screen relative" style={{
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
    }}>
      {/* Animated background particles */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -inset-10 opacity-10">
          <div className="absolute top-1/4 left-1/4 w-72 h-72 bg-purple-300 rounded-full mix-blend-multiply filter blur-xl animate-pulse"></div>
          <div className="absolute top-3/4 right-1/4 w-72 h-72 bg-yellow-300 rounded-full mix-blend-multiply filter blur-xl animate-pulse" style={{animationDelay: '2s'}}></div>
          <div className="absolute top-1/2 left-1/2 w-72 h-72 bg-pink-300 rounded-full mix-blend-multiply filter blur-xl animate-pulse" style={{animationDelay: '4s'}}></div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-16 max-w-4xl relative z-10">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-6xl font-bold bg-gradient-to-r from-primary to-purple-600 bg-clip-text text-transparent mb-6 animate-fade-in">
            Forsythe Publishing & Marketing
          </h1>
          <div className="inline-flex items-center px-6 py-3 bg-gradient-to-r from-primary to-gold text-primary-foreground rounded-full text-lg font-semibold shadow-elegant animate-slide-up">
            Commission-only • Weekly payouts • DFW + Remote
          </div>
        </div>

        {/* Hero Section */}
        <div className="bg-card/80 dark:bg-card/80 backdrop-blur-sm rounded-2xl p-8 shadow-elegant border border-border/20 mb-8 animate-scale-in">
          <div className="text-center mb-8">
            <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-4">
              We're Looking for Motivated Individuals
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Join our dynamic team and be part of a growing publishing and marketing company.
              Competitive commissions, flexible remote work, and weekly payouts await.
            </p>
          </div>

          {/* Video Section */}
          <div className="bg-muted/50 rounded-xl p-6 mb-8">
            <h3 className="text-xl font-semibold text-foreground mb-4 text-center">
              Watch Our Recruiting Video
            </h3>
            <div className="aspect-video bg-muted rounded-lg flex items-center justify-center shadow-soft">
              <div className="text-center">
                <div className="text-4xl mb-2">🎥</div>
                <p className="text-muted-foreground">
                  Video would play here: Forsythe_Recruiting_Ad.mp4
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Contact Section */}
        <div className="bg-card/80 dark:bg-card/80 backdrop-blur-sm rounded-2xl p-8 shadow-elegant border border-border/20 animate-fade-in" style={{animationDelay: '0.3s'}}>
          <h3 className="text-2xl font-bold text-center text-foreground mb-6">
            Get in Touch
          </h3>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            <a
              href="https://forsythepublishingandmarketing.agency"
              className="flex items-center justify-center px-6 py-4 bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white rounded-xl font-semibold transition-all duration-300 shadow-soft hover:shadow-elegant hover:scale-105 animate-micro-bounce"
            >
              🌐 Website
            </a>

            <a
              href="mailto:forsythepublishing@gmail.com"
              className="flex items-center justify-center px-6 py-4 bg-gradient-to-r from-primary to-gold hover:from-gold hover:to-primary text-primary-foreground rounded-xl font-semibold transition-all duration-300 shadow-soft hover:shadow-elegant hover:scale-105 animate-micro-bounce"
              style={{animationDelay: '0.1s'}}
            >
              📧 Email
            </a>

            <a
              href="tel:8172108487"
              className="flex items-center justify-center px-6 py-4 bg-gradient-to-r from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700 text-white rounded-xl font-semibold transition-all duration-300 shadow-soft hover:shadow-elegant hover:scale-105 animate-micro-bounce"
              style={{animationDelay: '0.2s'}}
            >
              📞 (817) 210-8487
            </a>

            <a
              href="tel:8172855295"
              className="flex items-center justify-center px-6 py-4 bg-gradient-to-r from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700 text-white rounded-xl font-semibold transition-all duration-300 shadow-soft hover:shadow-elegant hover:scale-105 animate-micro-bounce"
              style={{animationDelay: '0.3s'}}
            >
              📞 (817) 285-5295
            </a>

            <a
              href="tel:8179188301"
              className="flex items-center justify-center px-6 py-4 bg-gradient-to-r from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700 text-white rounded-xl font-semibold transition-all duration-300 shadow-soft hover:shadow-elegant hover:scale-105 animate-micro-bounce md:col-span-2 lg:col-span-1"
              style={{animationDelay: '0.4s'}}
            >
              📞 (817) 918-8301
            </a>
          </div>
        </div>

        {/* Footer */}
        <div className="text-center mt-12 text-muted-foreground animate-fade-in" style={{animationDelay: '0.5s'}}>
          <p>© 2025 Forsythe Publishing & Marketing. All rights reserved.</p>
        </div>
      </div>
    </div>
  );
}
