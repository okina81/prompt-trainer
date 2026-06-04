import { useState } from 'react';
import { EvaluationResult } from '../types';
import { supabase, isCloud } from '../lib/supabase';

const API_KEY = import.meta.env.VITE_ANTHROPIC_API_KEY as string;

export function useEvaluate() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Cloud mode: call the Edge Function so the API key stays server-side.
  const evaluateViaFunction = async (systemPrompt: string, userPrompt: string): Promise<EvaluationResult | null> => {
    const { data, error } = await supabase!.functions.invoke('evaluate', {
      body: { systemPrompt, userPrompt },
    });
    if (error) throw new Error(error.message || '評価に失敗しました');
    if (data && (data as { error?: string }).error) throw new Error((data as { error: string }).error);
    return data as EvaluationResult;
  };

  const evaluate = async (systemPrompt: string, userPrompt: string): Promise<EvaluationResult | null> => {
    setLoading(true);
    setError(null);

    try {
      if (isCloud) {
        const r = await evaluateViaFunction(systemPrompt, userPrompt);
        return r;
      }
      const res = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': API_KEY,
          'anthropic-version': '2023-06-01',
          'anthropic-dangerous-direct-browser-access': 'true',
        },
        body: JSON.stringify({
          model: 'claude-sonnet-4-20250514',
          max_tokens: 1000,
          system: systemPrompt,
          messages: [{ role: 'user', content: `評価対象のプロンプト：\n${userPrompt}` }],
        }),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error((errData as { error?: { message?: string } }).error?.message || `APIエラー: ${res.status}`);
      }

      const data = await res.json();
      const text = (data.content as { type: string; text?: string }[])
        .map((b) => (b.type === 'text' ? b.text || '' : ''))
        .join('');
      const clean = text.replace(/```json|```/g, '').trim();
      const parsed = JSON.parse(clean) as EvaluationResult;
      return parsed;
    } catch (e) {
      const msg = e instanceof Error ? e.message : '不明なエラー';
      setError(msg);
      return null;
    } finally {
      setLoading(false);
    }
  };

  return { evaluate, loading, error };
}
