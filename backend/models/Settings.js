const mongoose = require('mongoose');

const SettingsSchema = new mongoose.Schema({
  site: {
    title: { type: String, default: 'Radiant Blog Oasis' },
    description: { type: String, default: 'A beautiful blog platform for writers and readers' },
    keywords: { type: String, default: 'blog, writing, reading, articles' },
    favicon: { type: String, default: '' },
    logo: {
      light: { type: String, default: '' },
      dark: { type: String, default: '' }
    },
    footerLogo: { type: String, default: '' },
    footerText: { type: String, default: '© 2024 Radiant Blog Oasis. All rights reserved.' },
    contactEmail: { type: String, default: 'contact@radiantblog.com' },
    supportEmail: { type: String, default: 'support@radiantblog.com' },
    websiteName: { type: String, default: 'Radiant Blog Oasis' }
  },
  hero: {
    title: { type: String, default: 'Welcome to Radiant Blog Oasis' },
    subtitle: { type: String, default: 'Discover amazing stories and connect with writers' },
    description: { type: String, default: 'Join our community of writers and readers. Share your stories, read amazing content, and connect with like-minded people.' },
    buttonText: { type: String, default: 'Get Started' },
    buttonUrl: { type: String, default: '/register' },
    backgroundImage: { type: String, default: '' },
    enabled: { type: Boolean, default: true }
  },
  statistics: {
    stories: { type: Number, default: 2 },
    writers: { type: Number, default: 1 },
    categories: { type: Number, default: 6 },
    enabled: { type: Boolean, default: true }
  },
  appearance: {
    theme: { type: String, default: 'system' },
    primaryColor: { type: String, default: '#9b87f5' },
    secondaryColor: { type: String, default: '#f59e0b' },
    accentColor: { type: String, default: '#10b981' },
    sidebarPosition: { type: String, default: 'left' },
    featuredSlidesCount: { type: Number, default: 3 },
    showLatestBlogs: { type: Boolean, default: true },
    showPopularBlogs: { type: Boolean, default: true },
    enableComments: { type: Boolean, default: true },
    enableLikes: { type: Boolean, default: true },
    enableSharing: { type: Boolean, default: true }
  },
  social: {
    twitter: { type: String, default: '' },
    facebook: { type: String, default: '' },
    instagram: { type: String, default: '' },
    linkedin: { type: String, default: '' },
    youtube: { type: String, default: '' },
    tiktok: { type: String, default: '' },
    pinterest: { type: String, default: '' },
    enabled: { type: Boolean, default: true }
  },
  footer: {
    links: [
      {
        label: { type: String, default: '' },
        url: { type: String, default: '' },
        enabled: { type: Boolean, default: true }
      }
    ],
    columns: { type: Number, default: 4 },
    enabled: { type: Boolean, default: true }
  },
  pages: {
    about: {
      title: { type: String, default: 'About Us' },
      content: { type: String, default: 'We are a community of writers and readers passionate about sharing knowledge and stories.' },
      metaTitle: { type: String, default: 'About Us - Radiant Blog Oasis' },
      metaDescription: { type: String, default: 'Learn more about our community and mission.' },
      enabled: { type: Boolean, default: true }
    },
    terms: {
      title: { type: String, default: 'Terms & Conditions' },
      content: { type: String, default: 'By using our platform, you agree to these terms and conditions.' },
      metaTitle: { type: String, default: 'Terms & Conditions - Radiant Blog Oasis' },
      metaDescription: { type: String, default: 'Read our terms and conditions for using the platform.' },
      enabled: { type: Boolean, default: true }
    },
    privacy: {
      title: { type: String, default: 'Privacy Policy' },
      content: { type: String, default: 'We respect your privacy and protect your personal information.' },
      metaTitle: { type: String, default: 'Privacy Policy - Radiant Blog Oasis' },
      metaDescription: { type: String, default: 'Learn how we protect your privacy and personal data.' },
      enabled: { type: Boolean, default: true }
    },
    contact: {
      title: { type: String, default: 'Contact Us' },
      content: { type: String, default: 'Get in touch with us for any questions or support.' },
      metaTitle: { type: String, default: 'Contact Us - Radiant Blog Oasis' },
      metaDescription: { type: String, default: 'Contact our team for support and inquiries.' },
      enabled: { type: Boolean, default: true }
    },
    faq: {
      title: { type: String, default: 'Frequently Asked Questions' },
      content: { type: String, default: 'Find answers to common questions about our platform.' },
      metaTitle: { type: String, default: 'FAQ - Radiant Blog Oasis' },
      metaDescription: { type: String, default: 'Frequently asked questions and answers.' },
      enabled: { type: Boolean, default: true }
    },
    help: {
      title: { type: String, default: 'Help Center' },
      content: { type: String, default: 'Get help and support for using our platform.' },
      metaTitle: { type: String, default: 'Help Center - Radiant Blog Oasis' },
      metaDescription: { type: String, default: 'Get help and support for using our platform.' },
      enabled: { type: Boolean, default: true }
    }
  },
  security: {
    loginAttempts: { type: Number, default: 5 },
    sessionTimeout: { type: Number, default: 60 },
    requireEmailVerification: { type: Boolean, default: true },
    allowPasswordReset: { type: Boolean, default: true },
    twoFactorAuth: { type: Boolean, default: false },
    enableRegistration: { type: Boolean, default: true },
    enableGuestComments: { type: Boolean, default: false }
  },
  features: {
    enableEbooks: { type: Boolean, default: true },
    enableCoins: { type: Boolean, default: true },
    enableAds: { type: Boolean, default: true },
    enableNotifications: { type: Boolean, default: true },
    enableCategories: { type: Boolean, default: true },
    enableTags: { type: Boolean, default: true },
    enableSearch: { type: Boolean, default: true },
    enableNewsletter: { type: Boolean, default: true }
  },
  seo: {
    metaTitle: { type: String, default: 'Radiant Blog Oasis - Share Your Stories' },
    metaDescription: { type: String, default: 'A platform for writers and readers to share and discover amazing content.' },
    metaKeywords: { type: String, default: 'blog, writing, reading, stories, articles' },
    ogImage: { type: String, default: '' },
    twitterCard: { type: String, default: 'summary_large_image' },
    enableSitemap: { type: Boolean, default: true },
    enableRobots: { type: Boolean, default: true }
  }
}, { timestamps: true });

module.exports = mongoose.model('Settings', SettingsSchema); 