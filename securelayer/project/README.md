# SecureLayer - Cybersecurity & Tech Training Platform

A modern, responsive website for a cybersecurity and technology training company offering certificate verification, internship opportunities, and comprehensive training programs.

## 🚀 Features

### Core Functionality
- **Certificate Verification**: Real-time certificate validation system
- **Internship Program**: Complete application system with file uploads
- **Contact System**: Integrated contact forms with email notifications
- **Admin Panel**: Secure dashboard for managing applications and certificates
- **Responsive Design**: Optimized for desktop, tablet, and mobile devices

### AI-Powered Features
- Smart search functionality across all content
- Automated form validation and suggestions
- Real-time statistics and counters
- Dynamic content generation capabilities

### Technical Features
- **React 18** with TypeScript
- **React Router** for navigation
- **Framer Motion** for animations
- **React Hook Form** for form management
- **Tailwind CSS** for styling
- **Firebase** integration ready
- **EmailJS** for email services

## 🛠 Tech Stack

- **Frontend**: React 18, TypeScript, Tailwind CSS
- **Routing**: React Router DOM
- **Animations**: Framer Motion
- **Forms**: React Hook Form
- **Notifications**: React Hot Toast
- **Icons**: Lucide React
- **Backend Ready**: Firebase/Firestore
- **Email**: EmailJS/SendGrid integration ready

## 📦 Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd securelayer-website
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start development server**
   ```bash
   npm run dev
   ```

4. **Build for production**
   ```bash
   npm run build
   ```

## 🔧 Configuration

### Firebase Setup
1. Create a Firebase project at [Firebase Console](https://console.firebase.google.com)
2. Enable Firestore Database and Storage
3. Update `src/firebase/config.ts` with your Firebase configuration
4. Uncomment Firebase initialization code

### EmailJS Setup
1. Create an account at [EmailJS](https://www.emailjs.com)
2. Create email templates for contact and internship forms
3. Update `src/services/emailService.ts` with your EmailJS configuration

### Environment Variables
Create a `.env` file in the root directory:
```env
VITE_FIREBASE_API_KEY=your_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_auth_domain
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_EMAILJS_SERVICE_ID=your_service_id
VITE_EMAILJS_TEMPLATE_ID=your_template_id
VITE_EMAILJS_PUBLIC_KEY=your_public_key
```

## 📱 Pages & Components

### Pages
- **HomePage**: Hero section, services overview, testimonials
- **CertificateVerification**: Certificate lookup and validation
- **InternshipProgram**: Application form with file uploads
- **Contact**: Contact form with multiple subjects
- **AboutUs**: Company information and team profiles
- **AdminPanel**: Secure dashboard for management

### Components
- **Header**: Navigation with responsive mobile menu
- **Footer**: Links, newsletter signup, social media
- **ScrollProgress**: Visual scroll indicator
- **WhatsAppButton**: Floating WhatsApp contact button

## 🎨 Design Features

### UI/UX
- Modern gradient designs with blue/purple theme
- Smooth animations and hover effects
- Professional typography (system fonts optimized)
- Consistent spacing using 8px grid system
- Accessible color contrasts and focus states

### Responsive Design
- Mobile-first approach
- Breakpoints: sm (640px), md (768px), lg (1024px), xl (1280px)
- Optimized layouts for all screen sizes
- Touch-friendly interface elements

## 🔐 Security Features

- Form validation and sanitization
- File upload restrictions (PDF only for resumes)
- Admin panel access control ready
- HTTPS-ready configuration
- XSS protection through React

## 📊 Analytics & Tracking

Ready for integration with:
- Google Analytics
- Facebook Pixel
- Custom event tracking
- Performance monitoring

## 🚀 Deployment

### Netlify
```bash
npm run build
# Deploy dist folder to Netlify
```

### Vercel
```bash
npm run build
# Deploy using Vercel CLI or GitHub integration
```

### Firebase Hosting
```bash
npm run build
firebase deploy
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 📞 Support

For support and questions:
- Email: support@securelayer.com
- Phone: +1 (555) 123-4567
- WhatsApp: Available through the floating button

## 🔄 Updates

- **v1.0.0**: Initial release with core functionality
- **v1.1.0**: Added admin panel and enhanced animations
- **v1.2.0**: Integrated Firebase and EmailJS services

---

Built with ❤️ by SecureLayer Team