import React, { useState, useEffect } from 'react';
import { HolidayItem, CanteenMenuItem } from './types';
import { storageService } from './services/storageService';
import { usePWAInstall } from './hooks/usePWAInstall';
import { Navbar } from './components/Navbar';
import { HomeDashboard } from './components/HomeDashboard';
import { HolidayCalendar } from './components/HolidayCalendar';
import { CanteenMenu } from './components/CanteenMenu';
import { StudentNotes } from './components/StudentNotes';
import { StudentInfo } from './components/StudentInfo';
import { SchoolInfo } from './components/SchoolInfo';
import { Timetable } from './components/Timetable';
import { OtherServices } from './components/OtherServices';
import { GroupPhotos } from './components/GroupPhotos';
import { ShareLinkModal } from './components/ShareLinkModal';
import { InstallAppModal } from './components/InstallAppModal';

// High-fidelity generated image assets
import heroBannerImg from './assets/images/class_banner_hero_1791621181775.jpg';
import canteenSpecialImg from './assets/images/canteen_meal_special_1791621203585.jpg';

export default function App() {
  const [holidays, setHolidays] = useState<HolidayItem[]>([]);
  const [canteenMenu, setCanteenMenu] = useState<CanteenMenuItem[]>([]);

  // Navigation & Modals
  const [activeTab, setActiveTab] = useState<'home' | 'holidays' | 'canteen' | 'notes' | 'timetable' | 'student-info' | 'school-info' | 'group-photos' | 'other-services'>('home');
  const [showShareModal, setShowShareModal] = useState(false);
  const [showInstallModal, setShowInstallModal] = useState(false);

  // Chrome & PWA installation hook
  const { isInstallable, install } = usePWAInstall();

  const handleTriggerInstall = async () => {
    if (isInstallable) {
      const success = await install();
      if (!success) {
        setShowInstallModal(true);
      }
    } else {
      setShowInstallModal(true);
    }
  };

  // Initialize data on mount
  useEffect(() => {
    const loadedHolidays = storageService.getHolidays();
    const loadedMenu = storageService.getCanteenMenu();

    setHolidays(loadedHolidays);
    setCanteenMenu(loadedMenu);

    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'classmate_holidays_v1') {
        setHolidays(storageService.getHolidays());
      } else if (e.key === 'classmate_canteen_v1') {
        setCanteenMenu(storageService.getCanteenMenu());
      }
    };

    window.addEventListener('storage', handleStorageChange);
    return () => {
      window.removeEventListener('storage', handleStorageChange);
    };
  }, []);

  // Holiday handlers
  const handleAddHoliday = (newH: Omit<HolidayItem, 'id'>) => {
    storageService.addHoliday(newH);
    setHolidays(storageService.getHolidays());
  };

  const handleUpdateHoliday = (updated: HolidayItem) => {
    storageService.updateHoliday(updated);
    setHolidays(storageService.getHolidays());
  };

  const handleDeleteHoliday = (id: string) => {
    storageService.deleteHoliday(id);
    setHolidays(storageService.getHolidays());
  };

  // Canteen handlers
  const handleAddCanteenItem = (item: Omit<CanteenMenuItem, 'id'>) => {
    storageService.addCanteenItem(item);
    setCanteenMenu(storageService.getCanteenMenu());
  };

  const handleUpdateCanteenItem = (item: CanteenMenuItem) => {
    storageService.updateCanteenItem(item);
    setCanteenMenu(storageService.getCanteenMenu());
  };

  const handleDeleteCanteenItem = (id: string) => {
    storageService.deleteCanteenItem(id);
    setCanteenMenu(storageService.getCanteenMenu());
  };

  return (
    <div className="min-h-screen overflow-x-hidden bg-slate-50 flex flex-col font-sans text-slate-800">
      {/* Top Bar Navigation */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onInstallPwa={handleTriggerInstall}
        isInstallable={isInstallable}
        onOpenShareLink={() => setShowShareModal(true)}
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8">
        {activeTab === 'home' && (
          <HomeDashboard
            holidays={holidays}
            canteenMenu={canteenMenu}
            onNavigate={setActiveTab}
            onOpenShareModal={() => setShowShareModal(true)}
            bannerImage={heroBannerImg}
            onInstallPwa={handleTriggerInstall}
            isInstallable={isInstallable}
          />
        )}

        {activeTab === 'holidays' && (
          <HolidayCalendar
            holidays={holidays}
            onAddHoliday={handleAddHoliday}
            onUpdateHoliday={handleUpdateHoliday}
            onDeleteHoliday={handleDeleteHoliday}
          />
        )}

        {activeTab === 'canteen' && (
          <CanteenMenu
            menu={canteenMenu}
            onAddItem={handleAddCanteenItem}
            onUpdateItem={handleUpdateCanteenItem}
            onDeleteItem={handleDeleteCanteenItem}
            canteenImage={canteenSpecialImg}
          />
        )}

        {activeTab === 'notes' && (
          <StudentNotes />
        )}

        {activeTab === 'timetable' && (
          <Timetable />
        )}

        {activeTab === 'student-info' && (
          <StudentInfo />
        )}

        {activeTab === 'school-info' && (
          <SchoolInfo />
        )}

        {activeTab === 'group-photos' && (
          <GroupPhotos />
        )}

        {activeTab === 'other-services' && (
          <OtherServices />
        )}
      </main>

      {/* App Owner Footer */}
      <footer className="border-t border-slate-200 bg-white py-5 px-4 text-center">
        <p className="text-xl sm:text-2xl md:text-3xl font-black uppercase tracking-wider text-slate-900">
          OWNER: RITVIK CHAUHAN
        </p>
      </footer>

      {/* Share / Open Link Modal */}
      <ShareLinkModal
        isOpen={showShareModal}
        onClose={() => setShowShareModal(false)}
        onInstallPwa={handleTriggerInstall}
        isInstallable={isInstallable}
      />

      {/* Download & Install PWA Modal */}
      <InstallAppModal
        isOpen={showInstallModal}
        onClose={() => setShowInstallModal(false)}
        onInstall={install}
        isInstallable={isInstallable}
      />
    </div>
  );
}
