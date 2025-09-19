import React, { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { contactService } from '@/services/api';
import { toast } from 'sonner';

const Contact = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email || !subject || !message) {
      toast.error('Please fill in all fields');
      return;
    }
    setSubmitting(true);
    try {
      await contactService.submit({ name, email, subject, message });
      toast.success('Message sent successfully');
      setName(''); setEmail(''); setSubject(''); setMessage('');
    } catch (e: any) {
      toast.error(e?.response?.data?.message || 'Failed to send message');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container mx-auto px-4 py-12 max-w-2xl">
      <h1 className="text-3xl font-bold mb-2">Contact Us</h1>
      <p className="text-muted-foreground mb-8">Support Hours: 24/7 available</p>
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input placeholder="Your Name" value={name} onChange={e => setName(e.target.value)} />
        <Input placeholder="Your Email" type="email" value={email} onChange={e => setEmail(e.target.value)} />
        <Input placeholder="Subject" value={subject} onChange={e => setSubject(e.target.value)} />
        <Textarea placeholder="Your Message" rows={5} value={message} onChange={e => setMessage(e.target.value)} />
        <Button type="submit" disabled={submitting}>{submitting ? 'Sending...' : 'Send Message'}</Button>
      </form>
    </div>
  );
};

export default Contact;


