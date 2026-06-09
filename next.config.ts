// import type { NextConfig } from "next";
// const bucketUrl = process.env.NEXT_PUBLIC_BUCKET_URL || "";
// const { hostname } = new URL(bucketUrl);
// const nextConfig: NextConfig = {
//     /* config options here */
//     reactCompiler: false,
//     images: {
//         remotePatterns: [
//             {
//                 protocol: "https",
//                 hostname: hostname, // dynamic based on env
//                 pathname: "/**",
//             },
//         ],
//     },
// };

// export default nextConfig;



import type { NextConfig } from "next";
const bucketUrl = process.env.NEXT_PUBLIC_API_URL || "";
const { hostname } = new URL(bucketUrl);
const nextConfig: NextConfig = {
    // reactCompiler: false,
    transpilePackages: ['jodit', 'jodit-react'],
        images: {
        remotePatterns: [
            {
                protocol: "https",
                hostname: hostname, // dynamic based on env
                pathname: "/**",
            },
        ],
    },
};
export default nextConfig;





// import type { NextConfig } from "next";
// const getHostname = () => {
//   try {
//     const bucketUrl = process.env.NEXT_PUBLIC_BUCKET_URL;
//     if (bucketUrl) {
//       return new URL(bucketUrl).hostname;
//     }
//     return "betopia-user-profile.s3.us-east-1.amazonaws.com"; // Fallback to your staging bucket
//   } catch (e) {
//     return ""; 
//   }
// };

// const nextConfig: NextConfig = {
//     // 1. Move reactCompiler into experimental (Fixes the unrecognized key error)
//     experimental: {
//         reactCompiler: false,
//     },
    
//     images: {
//         remotePatterns: [
//             {
//                 protocol: "https",
//                 hostname: getHostname(),
//                 pathname: "/**",
//             },
//         ],
//     },

//     // 2. Add this to help debug build issues if they persist
//     typescript: {
//         ignoreBuildErrors: false,
//     },
// };

// export default nextConfig;
