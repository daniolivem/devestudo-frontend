import { render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import TopicCard from '../TopicCard';

function renderTopicCard(props = {}) {
  const topic = {
    id: 'topic-1',
    title: 'Como testar um tópico?',
    content: 'Conteúdo',
    tags: [],
    repliesCount: 0,
    votes: 0,
    hasVoted: false,
    ...props.topic,
  };

  return render(
    <MemoryRouter>
      <TopicCard
        topic={topic}
        canVote={props.canVote}
        isAdmin={props.isAdmin ?? false}
        isMentor={false}
        onOpen={vi.fn()}
        onEdit={vi.fn()}
        onDelete={vi.fn()}
        onUpvote={vi.fn()}
      />
    </MemoryRouter>,
  );
}

describe('TopicCard', () => {
  it('does not show a vote control when voting is disallowed for the topic author', () => {
    renderTopicCard({ canVote: false });

    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('keeps the remove-vote control visible for an existing vote', () => {
    renderTopicCard({ canVote: true, topic: { hasVoted: true, votes: 1 } });

    expect(screen.getByRole('button', { name: /remover voto/i })).toBeInTheDocument();
  });

  it('places the report action after the management actions', () => {
    const { container } = renderTopicCard({
      isAdmin: true,
      topic: { userId: 'author-1', currentUserId: 'admin-1' },
    });
    const actions = container.querySelector('.forum-admin-actions');

    expect(within(actions).getAllByRole('button').map((button) => button.textContent))
      .toEqual(['Moderar', 'Editar', 'Excluir', 'Denunciar']);
  });
});
