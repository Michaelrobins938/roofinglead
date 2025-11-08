'use client';

import { useState, useEffect } from 'react';
import { EmailTemplates } from '@/components/features/EmailTemplates';

const EmailTemplatesPage = () => {
  return (
    <div className="space-y-8">
      <EmailTemplates />
    </div>
  );
};

export default EmailTemplatesPage;