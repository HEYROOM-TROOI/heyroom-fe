import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    return [
      { source: "/dashboard/admin", destination: "/admin/dashboard", permanent: false },
      { source: "/dashboard/owner", destination: "/owner/dashboard", permanent: false },
      { source: "/dashboard/staff", destination: "/staff/dashboard", permanent: false },
      { source: "/dashboard/tenant", destination: "/tenant/dashboard", permanent: false },
    ];
  },
  async rewrites() {
    return {
      beforeFiles: [
        { source: "/admin", destination: "/dashboard/admin" },
        { source: "/admin/dashboard", destination: "/dashboard/admin" },
        { source: "/admin/:path*", destination: "/:path*" },
        { source: "/owner", destination: "/dashboard/owner" },
        { source: "/owner/dashboard", destination: "/dashboard/owner" },
        { source: "/owner/:path*", destination: "/:path*" },
        { source: "/staff", destination: "/dashboard/staff" },
        { source: "/staff/dashboard", destination: "/dashboard/staff" },
        { source: "/staff/:path*", destination: "/:path*" },
        { source: "/tenant", destination: "/dashboard/tenant" },
        { source: "/tenant/dashboard", destination: "/dashboard/tenant" },
        { source: "/tenant/:path*", destination: "/:path*" },
      ],
    };
  },
};

export default nextConfig;
