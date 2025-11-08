import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Recruiting | Forsythe Dashboard',
  description: 'Recruiting tools and resources for Forsythe Publishing & Marketing',
};

export default function RecruitingPage() {
  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Page Header */}
      <div className="text-center py-8">
        <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-primary to-purple-600 bg-clip-text text-transparent mb-4">
          Forsythe Recruiting Center
        </h1>
        <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
          Build your team with our comprehensive recruiting tools and resources
        </p>
      </div>

      {/* Main Content Cards */}
      <div className="grid md:grid-cols-2 gap-6">
        {/* Job Postings Card */}
        <div className="bg-card rounded-xl p-6 shadow-soft border border-border">
          <div className="flex items-center mb-4">
            <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center mr-3">
              <span className="text-2xl">📋</span>
            </div>
            <h2 className="text-xl font-semibold text-foreground">Job Postings</h2>
          </div>
          <p className="text-muted-foreground mb-4">
            Create and manage job postings for publishing and marketing roles.
          </p>
          <button className="w-full bg-primary hover:bg-primary/90 text-primary-foreground py-2 px-4 rounded-lg font-medium transition-colors">
            Manage Postings
          </button>
        </div>

        {/* Candidate Pipeline */}
        <div className="bg-card rounded-xl p-6 shadow-soft border border-border">
          <div className="flex items-center mb-4">
            <div className="w-10 h-10 bg-green-500/10 rounded-lg flex items-center justify-center mr-3">
              <span className="text-2xl">👥</span>
            </div>
            <h2 className="text-xl font-semibold text-foreground">Candidate Pipeline</h2>
          </div>
          <p className="text-muted-foreground mb-4">
            Track and manage potential candidates through the hiring process.
          </p>
          <button className="w-full bg-green-500 hover:bg-green-600 text-white py-2 px-4 rounded-lg font-medium transition-colors">
            View Pipeline
          </button>
        </div>
      </div>

      {/* Recruitment Landing Page Preview */}
      <div className="bg-card rounded-xl p-6 shadow-soft border border-border">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-semibold text-foreground">Public Recruiting Page</h2>
          <a
            href="/recruiting-landing"
            target="_blank"
            className="bg-primary hover:bg-primary/90 text-primary-foreground px-4 py-2 rounded-lg font-medium transition-colors"
          >
            View Public Page
          </a>
        </div>

        <div className="bg-muted/50 rounded-lg p-6">
          <div className="text-center mb-6">
            <h3 className="text-xl font-bold text-foreground mb-2">
              Forsythe Publishing & Marketing — Recruiting Ad
            </h3>
            <div className="inline-flex items-center px-4 py-2 bg-gradient-to-r from-primary to-gold text-primary-foreground rounded-full text-sm font-semibold">
              Commission-only • Weekly payouts • DFW + Remote
            </div>
          </div>

          <p className="text-muted-foreground text-center mb-4">
            We&apos;re looking for motivated individuals to join our dynamic team and be part of a growing publishing and marketing company.
          </p>

          {/* Contact Buttons Preview */}
          <div className="flex flex-wrap gap-3 justify-center">
            <div className="bg-green-500 text-white px-4 py-2 rounded-lg text-sm">
              🌐 Website
            </div>
            <div className="bg-primary text-primary-foreground px-4 py-2 rounded-lg text-sm">
              📧 Email
            </div>
            <div className="bg-purple-500 text-white px-4 py-2 rounded-lg text-sm">
              📞 Call Us
            </div>
          </div>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-card rounded-lg p-4 text-center shadow-soft border border-border">
          <div className="text-2xl font-bold text-primary mb-1">12</div>
          <div className="text-sm text-muted-foreground">Active Postings</div>
        </div>
        <div className="bg-card rounded-lg p-4 text-center shadow-soft border border-border">
          <div className="text-2xl font-bold text-green-500 mb-1">45</div>
          <div className="text-sm text-muted-foreground">Applications</div>
        </div>
        <div className="bg-card rounded-lg p-4 text-center shadow-soft border border-border">
          <div className="text-2xl font-bold text-blue-500 mb-1">8</div>
          <div className="text-sm text-muted-foreground">Interviews</div>
        </div>
        <div className="bg-card rounded-lg p-4 text-center shadow-soft border border-border">
          <div className="text-2xl font-bold text-gold mb-1">3</div>
          <div className="text-sm text-muted-foreground">Hired This Month</div>
        </div>
      </div>
    </div>
  );
}
