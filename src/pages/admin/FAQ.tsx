import React, { useEffect, useState } from 'react';
import { faqService } from '@/services/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { toast } from 'sonner';

const AdminFAQ = () => {
  const [faqs, setFaqs] = useState<any[]>([]);
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const data = await faqService.list();
      setFaqs(data || []);
    } catch (e) {
      toast.error('Failed to load FAQs');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const addFAQ = async () => {
    if (!question) return toast.error('Question is required');
    setSaving(true);
    try {
      await faqService.create({ question, answer });
      setQuestion(''); setAnswer('');
      await load();
      toast.success('FAQ added');
    } catch (e:any) {
      toast.error(e?.response?.data?.message || 'Failed to add FAQ');
    } finally {
      setSaving(false);
    }
  };

  const removeFAQ = async (id: string) => {
    try {
      await faqService.remove(id);
      await load();
      toast.success('FAQ removed');
    } catch (e) {
      toast.error('Failed to remove FAQ');
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold tracking-tight">Manage FAQ</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Input placeholder="Question" value={question} onChange={e => setQuestion(e.target.value)} />
        <Textarea placeholder="Answer" value={answer} onChange={e => setAnswer(e.target.value)} rows={4} />
      </div>
      <Button onClick={addFAQ} disabled={saving}>{saving ? 'Saving...' : 'Add FAQ'}</Button>

      <div className="border rounded-md overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-muted">
              <th className="text-left p-3">Question</th>
              <th className="text-left p-3">Answer</th>
              <th className="text-right p-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td className="p-3" colSpan={3}>Loading...</td></tr>
            ) : faqs.length === 0 ? (
              <tr><td className="p-3" colSpan={3}>No FAQs yet</td></tr>
            ) : (
              faqs.map(faq => (
                <tr key={faq._id} className="border-t">
                  <td className="p-3 align-top max-w-md">{faq.question}</td>
                  <td className="p-3 align-top">{faq.answer}</td>
                  <td className="p-3 text-right">
                    <Button variant="destructive" size="sm" onClick={() => removeFAQ(faq._id)}>Delete</Button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdminFAQ;


