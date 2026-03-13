type MasterOption = {
  value: string;
  label: string;
  metadata?: {
    icon?: string;
    rtl?: boolean;
    locale?: string;
    [key: string]: string | boolean | undefined;
  };
};
