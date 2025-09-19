import React, { useEffect, useState } from 'react';
import { contactService } from '@/services/api';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { formatSimpleText } from '@/utils/textUtils';
import { toast } from 'sonner';

const AdminContactMessages = () => {
  const [messages, setMessages] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [answers, setAnswers] = useState<Record<string, string>>({});

  const load = async () => {
    setLoading(true);
    try {
      const data = await contactService.list();
      setMessages(data || []);
    } catch (e) {
      toast.error('Failed to load messages');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const answer = async (id: string) => {
    const text = answers[id]?.trim();
    if (!text) return toast.error('Please enter an answer');
    try {
      await contactService.answer(id, text);
      toast.success('Answer saved');
      setAnswers(prev => ({ ...prev, [id]: '' }));
      await load();
    } catch (e) {
      toast.error('Failed to save answer');
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold tracking-tight">Contact Messages</h1>
      <div className="border rounded-md overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-muted">
              <th className="text-left p-3">From</th>
              <th className="text-left p-3">Subject</th>
              <th className="text-left p-3">Message</th>
              <th className="text-left p-3">Status</th>
              <th className="text-right p-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td className="p-3" colSpan={5}>Loading...</td></tr>
            ) : messages.length === 0 ? (
              <tr><td className="p-3" colSpan={5}>No messages</td></tr>
            ) : messages.map(m => (
              <tr key={m._id} className="border-t align-top">
                <td className="p-3">{m.name}<div className="text-xs text-muted-foreground">{m.email}</div></td>
                <td className="p-3">{m.subject}</td>
                <td className="p-3">
                  <div dangerouslySetInnerHTML={{ __html: formatSimpleText(m.message) }} />
                </td>
                <td className="p-3 capitalize">{m.status}</td>
                <td className="p-3 text-right">
                  {m.status === 'new' ? (
                    <div className="space-y-2 min-w-[240px]">
                      <Textarea rows={3} placeholder="Write answer..." value={answers[m._id] || ''} onChange={e => setAnswers(prev => ({ ...prev, [m._id]: e.target.value }))} />
                      <Button size="sm" onClick={() => answer(m._id)}>Send Answer</Button>
                    </div>
                  ) : (
                    <div className="text-sm text-muted-foreground">Answered</div>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdminContactMessages;


