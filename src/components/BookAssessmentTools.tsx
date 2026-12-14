import React from 'react';
import FractionBookAssessmentView from './FractionBookAssessmentView';

/**
 * The public component name is preserved so the existing menu and navigation
 * continue to open the second assessment card without route changes.
 */
export const BookAssessmentTools: React.FC = () => (
  <FractionBookAssessmentView isMobileView={false} />
);
