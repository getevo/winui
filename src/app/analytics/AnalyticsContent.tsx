"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { LineChart } from "@/components/charts/LineChart";
import { AreaChart } from "@/components/charts/AreaChart";
import { Progress } from "@/components/ui/progress";

export default function AnalyticsContent() {
  const [selectedTab, setSelectedTab] = useState("overview");

  // Mock data for charts
  const cpuData = Array.from({ length: 20 }, (_, i) => ({
    x: `${i}:00`,
    value: 20 + Math.random() * 60,
  }));

  const memoryData = Array.from({ length: 20 }, (_, i) => ({
    x: `${i}:00`,
    value: 40 + Math.random() * 40,
  }));

  const networkData = Array.from({ length: 20 }, (_, i) => ({
    x: `${i}:00`,
    upload: Math.random() * 50,
    download: Math.random() * 80,
  }));

  const diskData = Array.from({ length: 20 }, (_, i) => ({
    x: `${i}:00`,
    read: Math.random() * 30,
    write: Math.random() * 20,
  }));

  const services = [
    { name: "Video Center", cpu: 13.1, memory: 133.1, diskRead: 1.3, diskWrite: 0 },
    { name: "File Manager", cpu: 8.2, memory: 95.4, diskRead: 0.8, diskWrite: 0.2 },
    { name: "Virtual Machine", cpu: 15.6, memory: 256.8, diskRead: 2.1, diskWrite: 1.4 },
    { name: "Storage Manager", cpu: 5.3, memory: 78.9, diskRead: 0.5, diskWrite: 0.1 },
    { name: "Photos", cpu: 2.1, memory: 45.2, diskRead: 0.2, diskWrite: 0 },
    { name: "Music", cpu: 1.8, memory: 32.6, diskRead: 0.1, diskWrite: 0 },
  ];

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="p-6 border-b border-gray-200">
        <div className="flex items-center gap-4">
          {/* Left Sidebar Tabs */}
          <div className="w-48 space-y-1">
            <div className="flex items-center gap-2 px-3 py-2 bg-blue-50 text-blue-700 rounded-lg">
              <div className="w-4 h-4 bg-blue-500 rounded"></div>
              <span className="text-sm font-medium">Running Status</span>
            </div>
            <div className="flex items-center gap-2 px-3 py-2 text-gray-600 hover:bg-gray-50 rounded-lg cursor-pointer">
              <div className="w-4 h-4 bg-gray-400 rounded"></div>
              <span className="text-sm">Service/Process</span>
            </div>
          </div>

          {/* System Stats */}
          <div className="flex-1 grid grid-cols-4 gap-8">
            <div className="text-center">
              <div className="text-2xl font-bold text-gray-900">14%</div>
              <div className="text-sm text-gray-600">CPU</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-gray-900">14%</div>
              <div className="text-sm text-gray-600">Memory</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-gray-900">2.3 KB/s</div>
              <div className="text-sm text-gray-600">Hard Disk/Read</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-gray-900">1.7 KB/s</div>
              <div className="text-sm text-gray-600">Hard Disk/Write</div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex">
        {/* Service List */}
        <div className="w-80 border-r border-gray-200 p-4">
          <div className="space-y-2">
            {services.map((service, index) => (
              <div
                key={service.name}
                className="flex items-center justify-between p-3 rounded-lg hover:bg-gray-50 cursor-pointer"
              >
                <div className="flex items-center gap-3">
                  <div className="w-6 h-6 bg-blue-500 rounded flex items-center justify-center">
                    <div className="w-3 h-3 bg-white rounded-sm"></div>
                  </div>
                  <span className="text-sm font-medium">{service.name}</span>
                </div>
                <div className="text-xs text-gray-500">
                  {service.cpu}% CPU
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Charts Area */}
        <div className="flex-1 p-6">
          <Tabs defaultValue="overview" className="h-full">
            <TabsList className="h-auto bg-transparent border-b border-gray-200 rounded-none p-0 gap-0 grid w-full grid-cols-6">
              <TabsTrigger 
                value="overview"
                className="border-0 rounded-none bg-transparent px-4 py-3 text-gray-600 hover:text-gray-900 hover:bg-gray-50 data-[state=active]:bg-white data-[state=active]:text-gray-900 data-[state=active]:border-b-2 data-[state=active]:border-blue-600 data-[state=active]:shadow-none transition-colors"
              >
                Overview
              </TabsTrigger>
              <TabsTrigger 
                value="cpu"
                className="border-0 rounded-none bg-transparent px-4 py-3 text-gray-600 hover:text-gray-900 hover:bg-gray-50 data-[state=active]:bg-white data-[state=active]:text-gray-900 data-[state=active]:border-b-2 data-[state=active]:border-blue-600 data-[state=active]:shadow-none transition-colors"
              >
                CPU
              </TabsTrigger>
              <TabsTrigger 
                value="gpu"
                className="border-0 rounded-none bg-transparent px-4 py-3 text-gray-600 hover:text-gray-900 hover:bg-gray-50 data-[state=active]:bg-white data-[state=active]:text-gray-900 data-[state=active]:border-b-2 data-[state=active]:border-blue-600 data-[state=active]:shadow-none transition-colors"
              >
                GPU
              </TabsTrigger>
              <TabsTrigger 
                value="memory"
                className="border-0 rounded-none bg-transparent px-4 py-3 text-gray-600 hover:text-gray-900 hover:bg-gray-50 data-[state=active]:bg-white data-[state=active]:text-gray-900 data-[state=active]:border-b-2 data-[state=active]:border-blue-600 data-[state=active]:shadow-none transition-colors"
              >
                Memory
              </TabsTrigger>
              <TabsTrigger 
                value="network"
                className="border-0 rounded-none bg-transparent px-4 py-3 text-gray-600 hover:text-gray-900 hover:bg-gray-50 data-[state=active]:bg-white data-[state=active]:text-gray-900 data-[state=active]:border-b-2 data-[state=active]:border-blue-600 data-[state=active]:shadow-none transition-colors"
              >
                Network
              </TabsTrigger>
              <TabsTrigger 
                value="disk"
                className="border-0 rounded-none bg-transparent px-4 py-3 text-gray-600 hover:text-gray-900 hover:bg-gray-50 data-[state=active]:bg-white data-[state=active]:text-gray-900 data-[state=active]:border-b-2 data-[state=active]:border-blue-600 data-[state=active]:shadow-none transition-colors"
              >
                Hard Disk
              </TabsTrigger>
            </TabsList>

            <TabsContent value="overview" className="mt-6 space-y-6">
              <div className="grid grid-cols-1 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-sm">CPU</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div style={{ height: '160px' }}>
                      <LineChart
                        data={cpuData}
                        series={[{ dataKey: "value", name: "CPU Usage", color: "#2F7BFF" }]}
                        height={160}
                      />
                    </div>
                    <p className="text-xs text-gray-500 mt-2">
                      ⚪ Utilization Rate 22% / Temperature 63°C
                    </p>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-sm">GPU</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div style={{ height: '160px' }}>
                      <LineChart
                        data={cpuData}
                        series={[{ dataKey: "value", name: "GPU Usage", color: "#2F7BFF" }]}
                        height={160}
                      />
                    </div>
                    <p className="text-xs text-gray-500 mt-2">
                      ⚪ Utilization Rate 0%
                    </p>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-sm">Memory</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div style={{ height: '160px' }}>
                      <LineChart
                        data={memoryData}
                        series={[{ dataKey: "value", name: "Memory Usage", color: "#7B61FF" }]}
                        height={160}
                      />
                    </div>
                    <p className="text-xs text-gray-500 mt-2">
                      ⚪ Utilization Rate 42%
                    </p>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-sm">Network</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div style={{ height: '160px' }}>
                      <LineChart
                        data={networkData}
                        series={[
                          { dataKey: "upload", name: "Upload", color: "#FFB020" },
                          { dataKey: "download", name: "Download", color: "#1FBF74" }
                        ]}
                        height={160}
                      />
                    </div>
                    <p className="text-xs text-gray-500 mt-2">
                      🟡 Upload 42.4 KB/s 🟢 Download 5.2 MB/s
                    </p>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            <TabsContent value="cpu" className="mt-6">
              <Card>
                <CardHeader>
                  <CardTitle>CPU Usage</CardTitle>
                </CardHeader>
                <CardContent>
                  <div style={{ height: '300px' }}>
                    <AreaChart
                      data={cpuData}
                      series={[{ dataKey: "value", name: "CPU", color: "#2F7BFF" }]}
                      height={300}
                    />
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="memory" className="mt-6">
              <Card>
                <CardHeader>
                  <CardTitle>Memory Usage</CardTitle>
                </CardHeader>
                <CardContent>
                  <div style={{ height: '300px' }}>
                    <AreaChart
                      data={memoryData}
                      series={[{ dataKey: "value", name: "Memory", color: "#7B61FF" }]}
                      height={300}
                    />
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="network" className="mt-6">
              <Card>
                <CardHeader>
                  <CardTitle>Network Activity</CardTitle>
                </CardHeader>
                <CardContent>
                  <div style={{ height: '300px' }}>
                    <LineChart
                      data={networkData}
                      series={[
                        { dataKey: "upload", name: "Upload", color: "#FFB020" },
                        { dataKey: "download", name: "Download", color: "#1FBF74" }
                      ]}
                      height={300}
                    />
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="disk" className="mt-6">
              <Card>
                <CardHeader>
                  <CardTitle>Hard Disk Activity</CardTitle>
                </CardHeader>
                <CardContent>
                  <div style={{ height: '300px' }}>
                    <LineChart
                      data={diskData}
                      series={[
                        { dataKey: "read", name: "Read", color: "#F15BB5" },
                        { dataKey: "write", name: "Write", color: "#1FBF74" }
                      ]}
                      height={300}
                    />
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
}