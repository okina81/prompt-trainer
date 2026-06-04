import { LearningPath } from '../types';

export const LEARNING_PATHS: LearningPath[] = [
  {
    id: 'prompt-basics',
    title: 'プロンプト基礎コース',
    description: 'ビジネスの実務シーンを題材に、意図が正確に伝わるプロンプトの組み立て方を順番に習得します。',
    icon: '✍️',
    challengeIds: ['email-reply', 'blog-ideas', 'data-analysis'],
  },
  {
    id: 'rag-design',
    title: 'RAG・検索拡張設計',
    description: '社内ドキュメントを根拠に回答させる検索拡張（RAG）の設計を学ぶコース。近日公開予定です。',
    icon: '📚',
    challengeIds: [],
    comingSoon: true,
  },
];
