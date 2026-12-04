window.KYK_DATA = window.KYK_DATA || {};

window.KYK_DATA.CATEGORIES = [
  window.KYK_DATA.CAT_NAD7AK,
  window.KYK_DATA.CAT_NEKTESHEF,
  window.KYK_DATA.CAT_7EKAYATNA,
  window.KYK_DATA.CAT_NE7LAM,
  window.KYK_DATA.CAT_NE2ARRAB,
  window.KYK_DATA.CAT_MOHEM
];

window.KYK_DATA.findCategory = function (categoryId) {
  return window.KYK_DATA.CATEGORIES.find((c) => c.id === categoryId) || null;
};

window.KYK_DATA.findSession = function (sessionNumber) {
  for (const cat of window.KYK_DATA.CATEGORIES) {
    const session = cat.sessions.find((s) => s.number === Number(sessionNumber));
    if (session) return { category: cat, session };
  }
  return null;
};

window.KYK_DATA.findCardById = function (cardId) {
  const fe = window.KYK_DATA.FIRST_EXPERIENCE;
  const feIndex = fe.cards.findIndex((c) => c.id === cardId);
  if (feIndex !== -1) {
    return {
      type: 'first-experience',
      card: fe.cards[feIndex],
      index: feIndex,
      title: fe.title,
      category: null,
      session: null
    };
  }
  for (const cat of window.KYK_DATA.CATEGORIES) {
    for (const session of cat.sessions) {
      const idx = session.cards.findIndex((c) => c.id === cardId);
      if (idx !== -1) {
        return {
          type: 'session',
          card: session.cards[idx],
          index: idx,
          title: session.title,
          category: cat,
          session
        };
      }
    }
  }
  return null;
};
