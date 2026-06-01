# Rodar o app localmente (Windows)

## Erro `exp://briland-premium.preview.emergentagent.com`

Esse link é de um **preview antigo na nuvem**. O Expo Go continua abrindo ele se você escolher o projeto na lista **Recentes**.

**Solução:** no celular, em Expo Go → remova o projeto antigo → escaneie só o QR **novo** do terminal do seu PC.

---

## Passo a passo (obrigatório)

### 1. Terminal na pasta certa

```powershell
cd C:\Users\Jonatas\Projects\Briland-Catalogo\frontend
```

### 2. Limpar cache e subir o servidor

```powershell
npm run start:clear
```

Aguarde aparecer no terminal algo como:

```text
Metro waiting on exp://192.168.x.x:8081
```

**Deixe esse terminal aberto** enquanto testa.

### 3. Web no navegador (PC)

Não use só `localhost` sem porta. Com o Metro rodando, pressione **`w`** no terminal do Expo **ou** abra:

```text
http://localhost:8081
```

Se não carregar:

- Confirme que o terminal não mostrou erro vermelho
- Tente `npm run web` (abre o modo web direto)
- Firewall: permita **Node.js** na rede privada

### 4. Celular (Expo Go)

1. Mesma rede Wi‑Fi que o PC  
2. Escaneie o QR do terminal (URL `exp://192.168...`, **não** `emergentagent.com`)  
3. Se falhar: pare o servidor (Ctrl+C) e rode:

```powershell
npm run start:tunnel
```

Use o QR do modo **tunnel** (funciona com redes diferentes / firewall).

---

## Checklist se nada abre

| Verificação | Ação |
|-------------|------|
| Pasta | Deve ser `...\frontend`, não a raiz do repo |
| Node | `node -v` → 18 ou 20+ |
| Dependências | `npm install` |
| Porta 8081 ocupada | Feche outros Expo/Metro ou reinicie o PC |
| Cache | Apague `.metro-cache` e rode `npm run start:clear` |
| Expo Go | Atualize o app na loja; limpe projetos recentes |

---

## Variáveis de ambiente

Arquivo `frontend/.env` com Supabase (ver `SUPABASE_SETUP.md` na raiz).
