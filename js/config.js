// Dados do seu projeto no Supabase (botão "Connect" no painel, ou Settings > API Keys).
// A chave "publishable" (começa com sb_publishable_) é feita para ficar no site:
// quem manda é a segurança do banco (sql/supabase.sql), que só permite ENVIAR briefings.
// NUNCA coloque aqui a chave "secret" ou "service_role".
window.BRIEFING_CONFIG = {
  SUPABASE_URL: '',   // ex.: https://abcdefghij.supabase.co
  SUPABASE_KEY: '',   // ex.: sb_publishable_xxxxxxxxxxxx
  TABLE: 'briefings',
  BRAND_NAME: 'LMVM Bureau Digital'   // aparece no topo do site e no PDF
};
