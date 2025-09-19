import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useSettings } from '@/context/SettingsContext';
import { faqService, contactService } from '@/services/api';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { ArrowLeft, Mail, Phone, MapPin, Clock, Globe, Send, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import Layout from '@/components/Layout';
import { formatSettingsContent } from '@/utils/textUtils';

const DynamicPage: React.FC = () => {
  const { pageType } = useParams<{ pageType: string }>();
  const navigate = useNavigate();
  const { settings } = useSettings();
  const [pageData, setPageData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [faqs, setFaqs] = useState<any[]>([]);
  const [faqsLoading, setFaqsLoading] = useState(false);
  
  // Contact form state
  const [contactForm, setContactForm] = useState({
    name: '',
    email: '',
    subject: '',
    message: ''
  });
  const [contactSubmitting, setContactSubmitting] = useState(false);

  useEffect(() => {
    if (settings && pageType) {
      const page = settings.pages?.[pageType];
      if (page && page.enabled) {
        setPageData(page);
      } else {
        toast.error('Page not found or disabled');
        navigate('/');
        return;
      }
      setIsLoading(false);
    }
  }, [settings, pageType, navigate]);

  // Load FAQs when page type is 'faq'
  useEffect(() => {
    if (pageType === 'faq') {
      loadFAQs();
    }
  }, [pageType]);

  const loadFAQs = async () => {
    setFaqsLoading(true);
    try {
      const data = await faqService.list();
      setFaqs(data || []);
    } catch (error) {
      console.error('Error loading FAQs:', error);
      toast.error('Failed to load FAQs');
    } finally {
      setFaqsLoading(false);
    }
  };

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!contactForm.name || !contactForm.email || !contactForm.subject || !contactForm.message) {
      toast.error('Please fill in all fields');
      return;
    }

    setContactSubmitting(true);
    try {
      await contactService.submit(contactForm);
      toast.success('Message sent successfully!');
      setContactForm({ name: '', email: '', subject: '', message: '' });
    } catch (error: any) {
      const message = error.response?.data?.message || 'Failed to send message';
      toast.error(message);
    } finally {
      setContactSubmitting(false);
    }
  };

  const handleContactChange = (field: string, value: string) => {
    setContactForm(prev => ({ ...prev, [field]: value }));
  };

  if (isLoading) {
    return (
      <div>
        <div className="container mx-auto px-4 py-12">
          <div className="animate-pulse">
            <div className="h-8 bg-gray-200 rounded w-1/3 mb-4"></div>
            <div className="space-y-3">
              <div className="h-4 bg-gray-200 rounded"></div>
              <div className="h-4 bg-gray-200 rounded w-5/6"></div>
              <div className="h-4 bg-gray-200 rounded w-4/6"></div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!pageData) {
    return (
      <div>
        <div className="container mx-auto px-4 py-12">
          <div className="text-center">
            <h1 className="text-2xl font-bold mb-4">Page Not Found</h1>
            <p className="text-muted-foreground mb-6">The page you're looking for doesn't exist.</p>
            <Button onClick={() => navigate('/')}>Go Home</Button>
          </div>
        </div>
      </div>
    );
  }

  const renderContactInfo = () => {
    if (pageType !== 'contact') return null;

    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-8">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 rounded-full bg-primary/10">
                <Mail className="h-5 w-5 text-primary" />
              </div>
              <h3 className="font-semibold">Email Support</h3>
            </div>
            <p className="text-sm text-muted-foreground mb-2">Get in touch via email</p>
            <a 
              href={`mailto:${settings?.site?.contactEmail || 'contact@example.com'}`}
              className="text-primary hover:underline font-medium"
            >
              {settings?.site?.contactEmail || 'contact@example.com'}
            </a>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 rounded-full bg-primary/10">
                <Clock className="h-5 w-5 text-primary" />
              </div>
              <h3 className="font-semibold">Response Time</h3>
            </div>
            <p className="text-sm text-muted-foreground mb-2">We typically respond within</p>
            <div className="text-sm">
              <p>24 hours during business days</p>
              <p>48 hours on weekends</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 rounded-full bg-primary/10">
                <Globe className="h-5 w-5 text-primary" />
              </div>
              <h3 className="font-semibold">Online Support</h3>
            </div>
            <p className="text-sm text-muted-foreground mb-2">Get help anytime</p>
            <Button variant="outline" className="w-full">
              Live Chat
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  };

  const renderContactForm = () => {
    if (pageType !== 'contact') return null;

    return (
      <Card className="mt-8">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Send className="h-5 w-5" />
            Send us a Message
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleContactSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="contact-name">Your Name</Label>
                <Input
                  id="contact-name"
                  placeholder="John Doe"
                  value={contactForm.name}
                  onChange={(e) => handleContactChange('name', e.target.value)}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="contact-email">Your Email</Label>
                <Input
                  id="contact-email"
                  type="email"
                  placeholder="you@example.com"
                  value={contactForm.email}
                  onChange={(e) => handleContactChange('email', e.target.value)}
                  required
                />
              </div>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="contact-subject">Subject</Label>
              <Input
                id="contact-subject"
                placeholder="How can we help you?"
                value={contactForm.subject}
                onChange={(e) => handleContactChange('subject', e.target.value)}
                required
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="contact-message">Message</Label>
              <Textarea
                id="contact-message"
                placeholder="Tell us more about your inquiry..."
                rows={5}
                value={contactForm.message}
                onChange={(e) => handleContactChange('message', e.target.value)}
                required
              />
            </div>
            
            <Button 
              type="submit" 
              disabled={contactSubmitting}
              className="w-full"
            >
              {contactSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Sending...
                </>
              ) : (
                <>
                  <Send className="w-4 h-4 mr-2" />
                  Send Message
                </>
              )}
            </Button>
          </form>
        </CardContent>
      </Card>
    );
  };

  const renderFAQ = () => {
    if (pageType !== 'faq') return null;

    if (faqsLoading) {
      return (
        <div className="space-y-6 mt-8">
          {[1, 2, 3].map((i) => (
            <Card key={i}>
              <CardHeader>
                <div className="animate-pulse">
                  <div className="h-6 bg-gray-200 rounded w-3/4 mb-2"></div>
                  <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="animate-pulse">
                  <div className="h-4 bg-gray-200 rounded mb-2"></div>
                  <div className="h-4 bg-gray-200 rounded w-5/6"></div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      );
    }

    if (faqs.length === 0) {
      return (
        <div className="text-center py-12">
          <p className="text-muted-foreground">No FAQs available at the moment.</p>
        </div>
      );
    }

    return (
      <div className="space-y-6 mt-8">
        {faqs.map((faq) => (
          <Card key={faq._id}>
            <CardHeader>
              <CardTitle className="text-lg">{faq.question}</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">{faq.answer}</p>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  };

  return (
    <div>
      <div className="container mx-auto px-4 py-12">
        <div className="max-w-4xl mx-auto">
          {/* Back Button */}
          <Button 
            variant="ghost" 
            onClick={() => navigate('/')}
            className="mb-6"
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Home
          </Button>

          {/* Page Header */}
          <div className="mb-8">
            <h1 className="text-4xl font-bold mb-4">{pageData.title}</h1>
            {pageData.metaDescription && (
              <p className="text-xl text-muted-foreground">{pageData.metaDescription}</p>
            )}
          </div>

          {/* Page Content */}
          <Card>
            <CardContent className="p-8">
              <div 
                className="prose prose-lg max-w-none dark:prose-invert"
                dangerouslySetInnerHTML={{ __html: formatSettingsContent(pageData.content) }}
              />
            </CardContent>
          </Card>

          {/* Additional Content Based on Page Type */}
          {renderContactInfo()}
          {renderContactForm()}
          {renderFAQ()}

          {/* Call to Action */}
          <div className="mt-12 text-center">
            <Button onClick={() => navigate('/')} className="btn-primary">
              Back to Home
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DynamicPage;
