import React from 'react';
import ChildOfA from '../components/ChildOfA';

export default function PageA() {
  return (
    <div>
      <h1>Page A</h1>
      <p>This page is lazy-loaded. Its child component imports a string from Page B.</p>
      <ChildOfA />
    </div>
  );
}
