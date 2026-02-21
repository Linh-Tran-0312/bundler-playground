import React from 'react';

// This string is used by a child of Page A – static import in that child
// will pull this entire chunk when loading Page A.
export const PAGE_B_LABEL = 'Data from Page B';

export default function PageB() {
  return (
    <div>
      <h1>Page B</h1>
      <p>You only need this chunk when you visit /b.</p>
      <p>Label: {PAGE_B_LABEL}</p>
    </div>
  );
}
