# Briefing de criação de site

Arquivos
- index.html                      formulário
- scss/                           estilos-fonte (main.scss + _tokens.scss)
- css/main.css                    CSS compilado (já incluído)
- js/main.js                      tema, validação, envio ao Supabase e PDF
- js/config.js                    URL e chave do Supabase, nome da marca
- js/vendor/                      biblioteca jsPDF (local, sem CDN)
- sql/supabase.sql                cria as tabelas e as regras de segurança
- .github/workflows/keepalive.yml evita a pausa do projeto gratuito

Passo a passo completo: veja a mensagem do chat (Supabase > SQL > config.js > teste > publicar > keep-alive).

Compilar o SCSS (só se editar scss/)
    npm install -g sass
    sass --watch scss/main.scss css/main.css
