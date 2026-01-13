import React, { createContext, useContext, useState } from 'react';

interface SummaryOption {
  title: string;
  info: string;
  summaryContext: string;
}

interface LanguageOption {
  title: string;
  flag: string;
  languageContext: string;
}

interface AppContextType {
  selectedSummaryType: SummaryOption | null;
  setSelectedSummaryType: (type: SummaryOption | null) => void;
  selectedLanguage: LanguageOption | null;
  setSelectedLanguage: (lang: LanguageOption | null) => void;
  videoUrl: string;
  setVideoUrl: (url: string) => void;
  videoTitle: string;
  setVideoTitle: (title: string) => void;
  thumbnailURL: string;
  setThumbnailURL: (url: string) => void;
  conversationId: string;
  setConversationId: (id: string) => void;
  homeScreenVideoUrl: string;
  setHomeScreenVideoUrl: (url: string) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [selectedSummaryType, setSelectedSummaryType] =
    useState<SummaryOption | null>(null);
  const [selectedLanguage, setSelectedLanguage] =
    useState<LanguageOption | null>(null);
  const [videoUrl, setVideoUrl] = useState('');
  const [videoTitle, setVideoTitle] = useState('');
  const [thumbnailURL, setThumbnailURL] = useState('');
  const [conversationId, setConversationId] = useState('');
  const [homeScreenVideoUrl, setHomeScreenVideoUrl] = useState('');
  return (
    <AppContext.Provider
      value={{
        selectedSummaryType,
        setSelectedSummaryType,
        selectedLanguage,
        setSelectedLanguage,
        videoUrl,
        setVideoUrl,
        videoTitle,
        setVideoTitle,
        thumbnailURL,
        setThumbnailURL,
        conversationId,
        setConversationId,
        homeScreenVideoUrl,
        setHomeScreenVideoUrl,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useAppContext() {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useAppContext must be used within an AppProvider');
  }
  return context;
}
