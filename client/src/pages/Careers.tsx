import { Button } from "@/components/ui/button";
import { useLocation } from "wouter";
import { Briefcase, MapPin, DollarSign } from "lucide-react";

export default function Careers() {
  const [, setLocation] = useLocation();

  const jobs = [
    {
      id: 1,
      title: "Senior Full Stack Engineer",
      department: "Engineering",
      location: "New York, NY",
      type: "Full-time",
      salary: "$150k - $200k",
      description: "Build scalable backend systems and modern frontend experiences for our streaming platform.",
    },
    {
      id: 2,
      title: "Product Manager",
      department: "Product",
      location: "Remote",
      type: "Full-time",
      salary: "$130k - $170k",
      description: "Lead product strategy and roadmap for our creator monetization features.",
    },
    {
      id: 3,
      title: "Content Moderator",
      department: "Trust & Safety",
      location: "New York, NY",
      type: "Full-time",
      salary: "$60k - $80k",
      description: "Help maintain a safe and inclusive community by reviewing and moderating content.",
    },
    {
      id: 4,
      title: "Marketing Manager",
      department: "Marketing",
      location: "Remote",
      type: "Full-time",
      salary: "$90k - $130k",
      description: "Develop and execute marketing strategies to grow our creator and viewer base.",
    },
    {
      id: 5,
      title: "Creator Success Manager",
      department: "Creator Relations",
      location: "Remote",
      type: "Full-time",
      salary: "$70k - $100k",
      description: "Support and grow our creator community with onboarding, training, and partnership opportunities.",
    },
    {
      id: 6,
      title: "DevOps Engineer",
      department: "Infrastructure",
      location: "Remote",
      type: "Full-time",
      salary: "$140k - $190k",
      description: "Design and maintain our cloud infrastructure, ensuring reliability and scalability.",
    },
  ];

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Hero Section */}
      <section className="border-b border-primary/10 py-12 md:py-20">
        <div className="max-w-4xl mx-auto px-4 md:px-6">
          <h1 className="text-4xl md:text-5xl font-serif font-bold text-primary mb-6 tracking-wider">
            Join Our Team
          </h1>
          <p className="text-lg text-muted-foreground">
            Help us build the future of streaming. We're looking for talented individuals who are passionate about creating unique experiences.
          </p>
        </div>
      </section>

      {/* Culture Section */}
      <section className="border-b border-primary/10 py-12 md:py-20">
        <div className="max-w-4xl mx-auto px-4 md:px-6">
          <h2 className="text-3xl font-serif font-bold text-foreground mb-8">Why Join Strange?</h2>
          <div className="grid md:grid-cols-3 gap-6">
            <div className="p-6 bg-secondary/20 border border-primary/10 rounded-lg">
              <h3 className="font-bold text-primary mb-2">Innovative Culture</h3>
              <p className="text-sm text-muted-foreground">
                Work on cutting-edge technology and creative solutions that impact millions of users.
              </p>
            </div>
            <div className="p-6 bg-secondary/20 border border-primary/10 rounded-lg">
              <h3 className="font-bold text-primary mb-2">Competitive Benefits</h3>
              <p className="text-sm text-muted-foreground">
                Comprehensive health insurance, 401(k), unlimited PTO, and professional development budget.
              </p>
            </div>
            <div className="p-6 bg-secondary/20 border border-primary/10 rounded-lg">
              <h3 className="font-bold text-primary mb-2">Remote-First</h3>
              <p className="text-sm text-muted-foreground">
                Work from anywhere with flexible hours and a supportive, collaborative team.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Open Positions */}
      <section className="py-12 md:py-20">
        <div className="max-w-4xl mx-auto px-4 md:px-6">
          <h2 className="text-3xl font-serif font-bold text-foreground mb-8">Open Positions</h2>
          <div className="space-y-4">
            {jobs.map((job) => (
              <div
                key={job.id}
                className="p-6 bg-secondary/20 border border-primary/10 rounded-lg hover:border-primary/30 transition-colors"
              >
                <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4 mb-4">
                  <div>
                    <h3 className="text-xl font-bold text-foreground mb-2">{job.title}</h3>
                    <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                      <div className="flex items-center gap-1">
                        <Briefcase className="h-4 w-4" />
                        {job.department}
                      </div>
                      <div className="flex items-center gap-1">
                        <MapPin className="h-4 w-4" />
                        {job.location}
                      </div>
                      <div className="flex items-center gap-1">
                        <DollarSign className="h-4 w-4" />
                        {job.salary}
                      </div>
                      <span className="px-2 py-1 bg-primary/10 text-primary rounded text-xs font-medium">
                        {job.type}
                      </span>
                    </div>
                  </div>
                </div>
                <p className="text-muted-foreground mb-4">{job.description}</p>
                <Button
                  className="bg-primary text-primary-foreground hover:bg-primary/90"
                  onClick={() => alert(`Apply for ${job.title} - Coming soon!`)}
                >
                  Apply Now
                </Button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="border-t border-primary/10 py-12 md:py-20">
        <div className="max-w-4xl mx-auto px-4 md:px-6 text-center">
          <h2 className="text-3xl font-serif font-bold text-foreground mb-6">Don't See Your Role?</h2>
          <p className="text-lg text-muted-foreground mb-8">
            We're always looking for talented people. Send us your resume and let's talk about how you can contribute.
          </p>
          <Button
            className="bg-primary text-primary-foreground hover:bg-primary/90"
            onClick={() => setLocation("/contact")}
          >
            Send Your Resume
          </Button>
        </div>
      </section>
    </div>
  );
}
