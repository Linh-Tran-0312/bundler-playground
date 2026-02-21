import React from 'react';
// Cross-chunk import: we only need the string, but we import from the Page B module.
// That makes the bundler load the entire Page B chunk when Page A loads.
import { PAGE_B_LABEL } from '../pages/PageB';

export default function ChildOfA() {
  return (
    <div className="box">
      <strong>Child of Page A</strong>
      <p>Uses a string from Page B: &quot;{PAGE_B_LABEL}&quot;</p>
      <p style={{ color: '#666', fontSize: '0.9em' }}>
        Because of this static import, the Page B chunk is fetched when you load Page A (check Network tab).
      </p>
    </div>
  );
}
