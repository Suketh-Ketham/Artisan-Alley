import React from 'react';

const UserInitials = ({ name, size = 'w-10 h-10', textClass = 'text-sm' }) => {
  const initials = name
    ? name
        .split(' ')
        .map((n) => n[0])
        .join('')
        .substring(0, 2)
        .toUpperCase()
    : '?';
    
  const colors = [
    'bg-terracotta-650 text-white',
    'bg-amber-600 text-white',
    'bg-craft-700 text-white',
    'bg-indigo-600 text-white',
    'bg-teal-700 text-white',
  ];
  
  const index = name ? name.length % colors.length : 0;
  const pickedColor = colors[index];

  return (
    <div class={`${size} rounded-full flex items-center justify-center font-bold tracking-wider shadow-sm flex-shrink-0 ${pickedColor} border border-white/20 select-none`}>
      <span class={textClass}>{initials}</span>
    </div>
  );
};

export default UserInitials;
