import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, Files, BarChart3, MessageCircle, Activity, TrendingUp } from "lucide-react";

export default function Home() {
  const stats = [
    {
      title: "Total Users",
      value: "2,543",
      change: "+12%",
      changeType: "positive" as const,
      icon: Users,
    },
    {
      title: "Files Uploaded",
      value: "12,847",
      change: "+8%",
      changeType: "positive" as const,
      icon: Files,
    },
    {
      title: "Analytics Views",
      value: "45,231",
      change: "+23%",
      changeType: "positive" as const,
      icon: BarChart3,
    },
    {
      title: "Support Tickets",
      value: "156",
      change: "-5%",
      changeType: "negative" as const,
      icon: MessageCircle,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Welcome Header */}
      <div>
        <h1 className="text-2xl font-semibold text-text-primary">
          Welcome to Dashboard Demo
        </h1>
        <p className="text-text-secondary">
          Here&apos;s an overview of your application
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <Card key={index} className="bg-bg-surface border-border">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-text-secondary">
                  {stat.title}
                </CardTitle>
                <Icon className="h-4 w-4 text-text-secondary" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-text-primary">
                  {stat.value}
                </div>
                <div className="flex items-center gap-1 text-xs">
                  <TrendingUp className={`h-3 w-3 ${
                    stat.changeType === "positive" 
                      ? "text-accent-success" 
                      : "text-accent-danger"
                  }`} />
                  <span className={
                    stat.changeType === "positive" 
                      ? "text-accent-success" 
                      : "text-accent-danger"
                  }>
                    {stat.change}
                  </span>
                  <span className="text-text-secondary">from last month</span>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="bg-bg-surface border-border">
          <CardHeader>
            <CardTitle className="text-base text-text-primary">Quick Actions</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center gap-3 p-3 rounded-md border border-border hover:bg-bg-subtle transition-colors cursor-pointer">
              <Users className="h-5 w-5 text-accent-primary" />
              <div>
                <div className="font-medium text-text-primary">Manage Users</div>
                <div className="text-sm text-text-secondary">View and manage user accounts</div>
              </div>
            </div>
            <div className="flex items-center gap-3 p-3 rounded-md border border-border hover:bg-bg-subtle transition-colors cursor-pointer">
              <Files className="h-5 w-5 text-accent-primary" />
              <div>
                <div className="font-medium text-text-primary">File Manager</div>
                <div className="text-sm text-text-secondary">Upload and organize files</div>
              </div>
            </div>
            <div className="flex items-center gap-3 p-3 rounded-md border border-border hover:bg-bg-subtle transition-colors cursor-pointer">
              <BarChart3 className="h-5 w-5 text-accent-primary" />
              <div>
                <div className="font-medium text-text-primary">Analytics</div>
                <div className="text-sm text-text-secondary">View detailed analytics and reports</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-bg-surface border-border">
          <CardHeader>
            <CardTitle className="text-base text-text-primary">Recent Activity</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center gap-3">
              <Activity className="h-4 w-4 text-accent-success" />
              <div className="flex-1">
                <div className="text-sm text-text-primary">New user registered</div>
                <div className="text-xs text-text-secondary">2 minutes ago</div>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Activity className="h-4 w-4 text-accent-primary" />
              <div className="flex-1">
                <div className="text-sm text-text-primary">File uploaded to storage</div>
                <div className="text-xs text-text-secondary">5 minutes ago</div>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Activity className="h-4 w-4 text-accent-warning" />
              <div className="flex-1">
                <div className="text-sm text-text-primary">Support ticket created</div>
                <div className="text-xs text-text-secondary">12 minutes ago</div>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Activity className="h-4 w-4 text-accent-success" />
              <div className="flex-1">
                <div className="text-sm text-text-primary">Analytics report generated</div>
                <div className="text-xs text-text-secondary">1 hour ago</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
