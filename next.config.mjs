/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,

  // sharp باینری بومی دارد و نباید وارد باندل سرور شود.
  // (node:sqlite چون builtin است، خودکار external می‌ماند.)
  serverExternalPackages: ["sharp"],

  images: {
    // تصاویر آپلودی از public/uploads سرو می‌شوند و به دامنه بیرونی نیاز ندارند.
    remotePatterns: [],
  },

  experimental: {
    serverActions: {
      // پیش‌فرض Next یک مگابایت است؛ عکس موبایل معمولاً ۳ تا ۶ مگابایت است و
      // آپلودش با «Body exceeded 1 MB limit» رد می‌شد. سقف واقعی را
      // storeImage (۸ مگابایت) تعیین می‌کند؛ این عدد کمی بالاتر است تا
      // سربار multipart هم جا شود. اگر nginx جلوی سایت است، client_max_body_size
      // آن هم باید دست‌کم همین باشد.
      bodySizeLimit: "10mb",
    },
  },
};

export default nextConfig;
