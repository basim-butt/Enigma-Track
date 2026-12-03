import { ReportType } from '../types';

export type MainTabParamList = {
  Dashboard: undefined;
  Vehicles: undefined;
  LiveMap: { focusVehicleId?: string } | undefined;
  Reports: undefined;
  Settings: undefined;
};

export type RootStackParamList = {
  MainTabs: undefined;
  AskQuery: { initialQuery?: string } | undefined;
  ReportDetail: { reportType: ReportType; title: string };
  Geofences: undefined;
  VoiceAlertSettings: undefined;
};
