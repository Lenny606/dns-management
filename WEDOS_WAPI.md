# WEDOS WAPI (Web API) – Dokumentace správy DNS

Tento dokument obsahuje specifikaci a popis integrace rozhraní **WEDOS WAPI (Web API)** pro správu domén a DNS záznamů. Slouží jako referenční příručka pro vývoj a automatizaci.

---

## 1. Základní informace a aktivace

WEDOS WAPI umožňuje programově spravovat DNS zóny a záznamy (WDNS) prostřednictvím HTTPS POST dotazů.

### Prerekvizity pro použití:
1. **Aktivní zálohový (kreditní) účet:** WAPI vyžaduje, aby měl uživatel aktivní zálohový účet, ze kterého se strhávají případné zpoplatněné operace.
2. **Aktivace v administraci:**
   - Přihlaste se do klientského centra WEDOS.
   - Přejděte do nastavení zákaznického účtu -> sekce **WAPI**.
   - Nastavte **WAPI heslo** (musí být odlišné od přihlašovacího hesla k účtu).
   - Přidejte **povolené IP adresy** (whitelist) vašeho serveru, odkud budou odcházet API požadavky.

### API Endpointy:
* **JSON:** `https://api.wedos.com/wapi/json`
* **XML:** `https://api.wedos.com/wapi/xml`

---

## 2. Protokol a formát požadavku

WAPI má specifické chování ohledně formátu požadavku. Ačkoliv se data odesílají ve formátu JSON, tělo HTTP POST požadavku musí být odesláno jako standardní formulářové pole s `Content-Type: application/x-www-form-urlencoded`.

Struktura POST dat:
```http
Content-Type: application/x-www-form-urlencoded

request={"request": { ... JSON STRUKTURA ... }}
```

### Struktura JSON požadavku:
```json
{
  "request": {
    "user": "vas-email@domena.cz",
    "auth": "vygenerovany-sha1-hash",
    "command": "nazev-prikazu",
    "clTRID": "volitelne-klientske-id-transakce",
    "test": 0,
    "data": {
      "parametr_prikazu_1": "hodnota"
    }
  }
}
```

* **`user`**: Přihlašovací e-mail k zákaznickému účtu WEDOS.
* **`auth`**: Autentizační podpis (viz sekce 3).
* **`command`**: Název volaného příkazu (např. `dns-rows-list`).
* **`clTRID`**: Libovolný identifikátor požadavku pro logování na straně klienta.
* **`test`**: Nastavením na `1` (nebo `true`) spustíte příkaz v testovacím režimu, kdy se neprovedou reálné změny v DNS.
* **`data`**: Objekt s parametry specifickými pro daný příkaz.

---

## 3. Výpočet autentizačního hashe (`auth`)

Autentizační podpis `auth` je SHA-1 hash složený ze tří částí spojených za sebou:
1. Uživatelský e-mail (`user`)
2. SHA-1 hash vašeho dedikovaného **WAPI hesla**
3. Aktuální hodina ve formátu `HH` (24h formát, např. `09` nebo `21`) v časovém pásmu **Europe/Prague** (GMT+1 / GMT+2 v létě).

### Vzorec:
$$\text{auth} = \text{SHA-1}\left( \text{user} + \text{SHA-1}(\text{WAPI\_heslo}) + \text{aktuální\_hodina} \right)$$

> [!IMPORTANT]
> Časové pásmo **Europe/Prague** je kritické. Pokud váš server běží v jiném časovém pásmu (např. UTC), výpočet hodiny se nebude shodovat se serverem WEDOS a API vrátí chybu autentizace.

---

## 4. Přehled DNS příkazů

### 4.1. Správa Domén

#### A. `dns-domains-list`
Vrátí seznam DNS domén spravovaných pod vaším účtem.
* **Vstupní `data`:**
  - `search` *(volitelné, string)*: Filtr pro vyhledání domény podle názvu.
  - `status` *(volitelné, string)*: Filtr stavu (např. `active`, `disabled`).
* **Příklad odpovědi:**
  ```json
  {
    "response": {
      "code": 1000,
      "result": "OK",
      "timestamp": 1623542400,
      "data": {
        "domain": [
          { "name": "mojedomena.cz", "status": "active" }
        ]
      }
    }
  }
  ```

#### B. `dns-domain-info`
Získá detailní informace o jedné nebo více doménách.
* **Vstupní `data`:**
  - `name` *(povinné, string)*: Název domény (lze zadat více domén oddělených čárkou).

#### C. `dns-domain-add`
Přidá novou doménu do DNS systému WEDOS.
* **Vstupní `data`:**
  - `name` *(povinné, string)*: Název domény.
  - `type` *(volitelné, string)*: Typ domény (`primary` nebo `secondary`). Výchozí je `primary`.
  - `primary_ip` *(vyžadováno pro secondary, string)*: IP adresa primárního DNS serveru.
  - `axfr_enabled` *(volitelné, int)*: Zapnutí odchozích AXFR transferů (`1` / `0`).

#### D. `dns-domain-delete`
Smaže doménu a všechny její DNS záznamy z DNS systému WEDOS.
* **Vstupní `data`:**
  - `name` *(povinné, string)*: Název domény.

#### E. `dns-domain-commit`
**Kritický příkaz.** Veškeré změny provedené pomocí příkazů pro správu záznamů (`dns-row-add`, `dns-row-update`, `dns-row-delete`) se nepropíší na DNS servery okamžitě, ale uloží se do fronty. Voláním `dns-domain-commit` změny schválíte a odešlete k distribuci.
* **Vstupní `data`:**
  - `name` *(povinné, string)*: Název domény, jejíž změny chcete zapsat.

---

### 4.2. Správa DNS Záznamů (Rows)

#### A. `dns-rows-list`
Vypíše všechny DNS záznamy pro danou doménu.
* **Vstupní `data`:**
  - `domain` *(povinné, string)*: Název domény.
* **Příklad struktury záznamu v odpovědi:**
  Každý záznam v poli `row` obsahuje:
  - `ID` *(int)*: Unikátní identifikátor záznamu (důležité pro update a delete).
  - `name` *(string)*: Název subdomény (např. `www`, popř. prázdný řetězec `@`).
  - `type` *(string)*: Typ záznamu (`A`, `AAAA`, `MX`, `CNAME`, `TXT`, etc.).
  - `ttl` *(int)*: Time-to-Live v sekundách.
  - `rdata` *(string)*: Hodnota záznamu (IP adresa, cíl CNAME, text TXT atd.).

#### B. `dns-row-add`
Přidá nový DNS záznam do zóny domény.
* **Vstupní `data`:**
  - `domain` *(povinné, string)*: Název domény.
  - `name` *(povinné, string)*: Subdoména (např. `www`, nebo prázdný řetězec `@`).
  - `type` *(povinné, string)*: Typ záznamu (`A`, `AAAA`, `MX`, `CNAME`, `TXT`, `SRV`...).
  - `ttl` *(povinné, int)*: TTL v sekundách (např. `1800`).
  - `rdata` *(povinné, string)*: Hodnota záznamu.

#### C. `dns-row-update`
Upraví existující DNS záznam.
* **Vstupní `data`:**
  - `domain` *(povinné, string)*: Název domény.
  - `row_id` *(povinné, int)*: ID upravovaného záznamu (získáte z `dns-rows-list`).
  - `ttl` *(povinné, int)*: Nové TTL.
  - `rdata` *(povinné, string)*: Nová hodnota záznamu.
  - `author_comment` *(volitelné, string)*: Poznámka autora.

> [!WARNING]
> Pomocí `dns-row-update` **nelze** změnit název subdomény (`name`) ani typ záznamu (`type`). Pokud potřebujete tyto hodnoty změnit, musíte původní záznam smazat a vytvořit nový.

#### D. `dns-row-delete`
Smaže existující DNS záznam.
* **Vstupní `data`:**
  - `domain` *(povinné, string)*: Název domény.
  - `row_id` *(povinné, int)*: ID mazaného záznamu.

---

## 5. Kódy odpovědí (Response Codes)

Odpověď z API vždy obsahuje stavový kód v `response.code`.
* **`1000` až `1999`:** Úspěch (nejčastěji `1000` = OK).
* **`2000` a vyšší:** Chyba.
  - `2009`: Neplatný formát požadavku (Invalid request / Request is empty).
  - `2201`: Nepodporovaná nebo rezervovaná TLD.
  - `2202`: Neplatný název domény.
  - `3223`: Přístup odepřen (neplatná IP adresa v whitelistu nebo špatná autentizace).
  - `3305`: Doména je uzamčena pro úpravy.
  - `3306`: Doména je již smazána.

---

## 6. Referenční implementace v TypeScriptu

Níže je uveden bezpečný a robustní TypeScript klientský wrapper pro komunikaci s WEDOS WAPI bez závislostí třetích stran (využívá standardní `fetch` API dostupné v moderním Node.js / Bun / Deno).

```typescript
import { createHash } from 'crypto';

export interface WapiConfig {
  user: string;
  wapiPass: string;
}

export interface WapiRequestPayload {
  command: string;
  data?: Record<string, any>;
  test?: boolean;
}

export interface WapiResponse<T = any> {
  response: {
    code: number;
    result: string;
    timestamp: number;
    data?: T;
  };
}

export class WedosWapiClient {
  private readonly user: string;
  private readonly wapiPassHash: string;
  private readonly endpoint = 'https://api.wedos.com/wapi/json';

  constructor(config: WapiConfig) {
    this.user = config.user;
    // Předběžný SHA-1 hash hesla pro optimalizaci dalších požadavků
    this.wapiPassHash = createHash('sha1').update(config.wapiPass).digest('hex');
  }

  /**
   * Spolehlivě spočítá aktuální hodinu v časovém pásmu Europe/Prague (00-23)
   */
  private getPragueHour(): string {
    const pragueHourStr = new Intl.DateTimeFormat('cs-CZ', {
      timeZone: 'Europe/Prague',
      hour: 'numeric',
      hour12: false,
    }).format(new Date());

    const hourNum = parseInt(pragueHourStr, 10) % 24;
    return String(hourNum).padStart(2, '0');
  }

  /**
   * Vygeneruje jednorázový autentizační hash pro aktuální hodinu
   */
  private generateAuthHash(): string {
    const pragueHour = this.getPragueHour();
    const concatenated = `${this.user}${this.wapiPassHash}${pragueHour}`;
    return createHash('sha1').update(concatenated).digest('hex');
  }

  /**
   * Odešle požadavek na WEDOS WAPI
   */
  public async send<T = any>(payload: WapiRequestPayload): Promise<T> {
    const auth = this.generateAuthHash();

    const requestBody = {
      request: {
        user: this.user,
        auth: auth,
        command: payload.command,
        test: payload.test ? 1 : 0,
        data: payload.data || {},
      },
    };

    // WAPI vyžaduje odeslání jako x-www-form-urlencoded s polem "request"
    const formData = new URLSearchParams();
    formData.append('request', JSON.stringify(requestBody));

    try {
      const response = await fetch(this.endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: formData.toString(),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const json = (await response.json()) as WapiResponse<T>;

      if (!json || !json.response) {
        throw new Error('Unknown API response structure.');
      }

      const { code, result } = json.response;

      // Kódy >= 2000 značí chybu ve WAPI
      if (code >= 2000) {
        throw new Error(`WAPI Error [${code}]: ${result}`);
      }

      return json.response.data as T;
    } catch (error) {
      console.error('WAPI request failed:', error);
      throw error;
    }
  }
}
```
