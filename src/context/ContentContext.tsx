import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type {
  CateringVendor,
  EventService,
  GalleryItem,
  ManagedEvent,
  SiteSettings,
  Venue,
} from '../types';
import { VENUES } from '../data/venues';
import { EVENT_SERVICES } from '../data/services';
import {
  DEFAULT_CATERING_VENDORS,
  DEFAULT_EVENTS,
  DEFAULT_GALLERY,
  DEFAULT_SITE_SETTINGS,
} from '../data/defaults';
import { fetchStorefrontContent } from '../lib/api';

interface ContentContextType {
  events: ManagedEvent[];
  gallery: GalleryItem[];
  venues: Venue[];
  services: EventService[];
  cateringVendors: CateringVendor[];
  siteSettings: SiteSettings;
  loading: boolean;
  error: string | null;
  refreshContent: () => Promise<void>;
}

const ContentContext = createContext<ContentContextType | undefined>(undefined);

export const ContentProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [events, setEvents] = useState<ManagedEvent[]>(DEFAULT_EVENTS);
  const [gallery, setGallery] = useState<GalleryItem[]>(DEFAULT_GALLERY);
  const [venues, setVenues] = useState<Venue[]>(VENUES);
  const [services, setServices] = useState<EventService[]>(EVENT_SERVICES);
  const [cateringVendors, setCateringVendors] = useState<CateringVendor[]>(
    DEFAULT_CATERING_VENDORS.filter((v) => v.status === 'Active')
  );
  const [siteSettings, setSiteSettings] = useState<SiteSettings>(DEFAULT_SITE_SETTINGS);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const refreshContent = useCallback(async () => {
    try {
      setError(null);
      const data = await fetchStorefrontContent();
      setEvents(data.events);
      setGallery(data.gallery);
      if (data.venues.length > 0) setVenues(data.venues);
      setServices(data.services);
      if (Array.isArray(data.cateringVendors)) setCateringVendors(data.cateringVendors);
      setSiteSettings(data.siteSettings);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load latest content.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshContent();
  }, [refreshContent]);

  return (
    <ContentContext.Provider
      value={{
        events,
        gallery,
        venues,
        services,
        cateringVendors,
        siteSettings,
        loading,
        error,
        refreshContent,
      }}
    >
      {children}
    </ContentContext.Provider>
  );
};

export function useContent(): ContentContextType {
  const context = useContext(ContentContext);
  if (!context) {
    throw new Error('useContent must be used within a ContentProvider');
  }
  return context;
}
