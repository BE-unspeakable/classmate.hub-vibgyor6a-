import React from 'react';
import { CanteenMenuItem } from '../types';
import { GurugramMenuSchedule } from './GurugramMenuSchedule';

interface CanteenMenuProps {
  menu?: CanteenMenuItem[];
  onAddItem?: (item: Omit<CanteenMenuItem, 'id'>) => void;
  onUpdateItem?: (item: CanteenMenuItem) => void;
  onDeleteItem?: (id: string) => void;
  canteenImage?: string;
}

export const CanteenMenu: React.FC<CanteenMenuProps> = () => {
  return (
    <div className="space-y-6 pb-12">
      {/* Official Gurugram Campus Catering Schedule (AY 2026-27 Table Matrix View Default) */}
      <GurugramMenuSchedule />
    </div>
  );
};
