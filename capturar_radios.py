import os, re, json, html, unicodedata
from urllib.request import Request, urlopen
from urllib.parse import urljoin, urlsplit

BASE = os.getcwd()
MANIFEST = "radios/manifest.json"

RADIOS = [
    # CRATO
    {
        "id": "urca-fm",
        "nome": "Rádio Universitária URCA",
        "cidade": "Crato",
        "frequencia": "94,3 FM",
        "pagina": "https://brazil.obiradio.com/radio/radio-universitaria-urca"
    },
    {
        "id": "radio-1059",
        "nome": "Rádio 105.9 FM",
        "cidade": "Crato",
        "frequencia": "105,9 FM",
        "pagina": "https://puroradio.com.br/radio/radio-105-9-fm-crato"
    },
    {
        "id": "bandnews-cariri",
        "nome": "BandNews FM Cariri",
        "cidade": "Crato",
        "frequencia": "97,5 FM",
        "pagina": "https://brazil.obiradio.com/radio/bandnews-fm-cariri"
    },
    {
        "id": "franciscana-web",
        "nome": "Rádio Franciscana Web",
        "cidade": "Crato",
        "frequencia": "Web",
        "pagina": "https://puroradio.com.br/radio/radio-franciscana-web"
    },
    {
        "id": "tribo-cariri",
        "nome": "Rádio Tribo Cariri",
        "cidade": "Crato",
        "frequencia": "Web",
        "pagina": "https://puroradio.com.br/radio/radio-tribo-cariri"
    },

    # JUAZEIRO DO NORTE
    {
        "id": "vale-fm-999",
        "nome": "Vale FM",
        "cidade": "Juazeiro do Norte",
        "frequencia": "99,9 FM",
        "pagina": "https://puroradio.com.br/radio/vale-fm-juazeiro-do-norte"
    },
    {
        "id": "radio-jm",
        "nome": "Rádio JM",
        "cidade": "Juazeiro do Norte",
        "frequencia": "107,1 FM",
        "pagina": "https://puroradio.com.br/radio/radio-jm-107-1-fm"
    },
    {
        "id": "adc-fm",
        "nome": "Rádio ADC",
        "cidade": "Juazeiro do Norte",
        "frequencia": "87,9 FM",
        "pagina": "https://puroradio.com.br/radio/radio-adc-87-9-fm"
    },
    {
        "id": "r1-web",
        "nome": "R1 Web Rádio",
        "cidade": "Juazeiro do Norte",
        "frequencia": "Web",
        "pagina": "https://puroradio.com.br/radio/r1-web-radio"
    },
    {
        "id": "nova-web",
        "nome": "Rádio Nova Web",
        "cidade": "Juazeiro do Norte",
        "frequencia": "Web",
        "pagina": "https://puroradio.com.br/radio/radio-nova-web-juazeiro-do-norte"
    },
    {
        "id": "atlantis-fm",
        "nome": "Rádio Atlantis FM",
        "cidade": "Juazeiro do Norte",
        "frequencia": "Web",
        "pagina": "https://puroradio.com.br/radio/radio-atlantis-fm"
    },
    {
        "id": "cariri-hitz",
        "nome": "Rádio Cariri Hitz",
        "cidade": "Juazeiro do Norte",
        "frequencia": "Web",
        "pagina": "https://puroradio.com.br/radio/radio-cariri-hitz"
    },
    {
        "id": "juamix",
        "nome": "Rádio JuáMix",
        "cidade": "Juazeiro do Norte",
        "frequencia": "Web",
        "pagina": "https://puroradio.com.br/radio/radio-juamix"
    }
]

AUDIO_EXT = (".mp3", ".aac", ".ogg", ".opus", ".m3u8", ".m3u", ".pls")
STREAM_WORDS = ("/stream", "/listen/", "/live", "/audio", "/radio.mp3")

def normalizar(txt):
    txt = unicodedata.normalize("NFKD", txt.lower())
    return "".join(c for c in txt if not unicodedata.combining(c))

def buscar_pagina(url):
    req = Request(url, headers={
        "User-Agent": "Mozilla/5.0 (Linux; Android 10) AppleWebKit/537.36 Chrome/120 Safari/537.36"
    })
    with urlopen(req, timeout=15) as r:
        return r.read().decode("utf-8", errors="replace")

def extrair_streams(pagina, conteudo):
    conteudo = html.unescape(conteudo).replace("\\/", "/")
    encontrados = []

    # URLs em atributos HTML e configurações JavaScript
    padroes = [
        r'''(?:src|href|data-src|data-url|data-stream)\s*=\s*["']([^"']+)["']''',
        r'''(?:file|streamUrl|stream_url|audioUrl|audio_url)\s*[:=]\s*["']([^"']+)["']''',
        r'''https?://[^\s"'<>\\]+'''
    ]

    for padrao in padroes:
        for item in re.findall(padrao, conteudo, flags=re.I):
            item = item.strip().rstrip(");,}")
            url = urljoin(pagina, item)

            partes = urlsplit(url)
            caminho = partes.path.lower()
            inteiro = url.lower()

            if not partes.scheme.startswith("http"):
                continue

            # Evita links de páginas comuns e imagens.
            parece_audio = (
                caminho.endswith(AUDIO_EXT)
                or any(p in caminho for p in STREAM_WORDS)
                or any(p in partes.query.lower() for p in ("stream", "audio", "listen"))
            )

            if parece_audio and url not in encontrados:
                encontrados.append(url)

    return encontrados

def resolver_playlist(url):
    if not url.lower().split("?")[0].endswith((".m3u", ".pls")):
        return url

    try:
        conteudo = buscar_pagina(url)
        for linha in conteudo.splitlines():
            linha = linha.strip()
            if not linha or linha.startswith("#"):
                continue
            if linha.lower().startswith("file1="):
                linha = linha.split("=", 1)[1]
            if linha.startswith("http"):
                return linha
    except Exception:
        pass

    return url

# Lê catálogo atual
if not os.path.exists(MANIFEST):
    raise SystemExit("ERRO: radios/manifest.json não encontrado.")

with open(MANIFEST, encoding="utf-8") as f:
    manifest = json.load(f)

if isinstance(manifest, list):
    caminhos = manifest
    formato_lista = True
else:
    caminhos = manifest.setdefault("radios", [])
    formato_lista = False

# Lê todos os JSONs já existentes, não apenas os que aparecem no manifest.
existentes = set()
ids_existentes = set()

for raiz, _, arquivos in os.walk("radios"):
    for arquivo in arquivos:
        if not arquivo.endswith(".json") or arquivo == "manifest.json":
            continue
        caminho = os.path.join(raiz, arquivo)
        try:
            with open(caminho, encoding="utf-8") as f:
                dados = json.load(f)
            existentes.add((
                normalizar(dados.get("nome", "")),
                normalizar(dados.get("cidade", ""))
            ))
            if dados.get("id"):
                ids_existentes.add(dados["id"])
        except Exception:
            continue

prefixo_radios = bool(caminhos and str(caminhos[0]).startswith("radios/"))

novas = []
sem_stream = []
ignoradas = []

for radio in RADIOS:
    chave = (normalizar(radio["nome"]), normalizar(radio["cidade"]))

    if chave in existentes or radio["id"] in ids_existentes:
        print("IGNORADA (já cadastrada):", radio["nome"])
        ignoradas.append(radio["nome"])
        continue

    print("\nCapturando:", radio["nome"], "-", radio["cidade"])

    try:
        conteudo = buscar_pagina(radio["pagina"])
        streams = extrair_streams(radio["pagina"], conteudo)
    except Exception as e:
        print("Página não acessível:", e)
        streams = []

    if not streams:
        print("Nenhum endereço direto encontrado.")
        sem_stream.append(radio["nome"])
        continue

    stream = resolver_playlist(streams[0])
    print("STREAM CAPTURADO:", stream)

    cidade_slug = "crato" if radio["cidade"] == "Crato" else "juazeiro-do-norte"
    pasta = os.path.join("radios", cidade_slug)
    os.makedirs(pasta, exist_ok=True)

    arquivo = os.path.join(pasta, radio["id"] + ".json")

    dados = {
        "id": radio["id"],
        "nome": radio["nome"],
        "cidade": radio["cidade"],
        "estado": "CE",
        "frequencia": radio["frequencia"],
        "stream": stream,
        "ativa": True,
        "validacao": "pendente",
        "fonte_captura": radio["pagina"]
    }

    with open(arquivo, "w", encoding="utf-8") as f:
        json.dump(dados, f, ensure_ascii=False, indent=2)

    caminho_manifest = arquivo.replace("\\", "/")
    if not prefixo_radios:
        caminho_manifest = caminho_manifest.removeprefix("radios/")

    if caminho_manifest not in caminhos:
        caminhos.append(caminho_manifest)

    novas.append((radio["nome"], arquivo))

# Salva manifest
with open(MANIFEST, "w", encoding="utf-8") as f:
    if formato_lista:
        json.dump(caminhos, f, ensure_ascii=False, indent=2)
    else:
        json.dump(manifest, f, ensure_ascii=False, indent=2)

print("\n========== RESULTADO ==========")
print("Novos JSONs:", len(novas))
for nome, arquivo in novas:
    print(" +", nome, "->", arquivo)

print("\nSem stream capturado:", len(sem_stream))
for nome in sem_stream:
    print(" -", nome)

print("\nIgnoradas por duplicidade:", len(ignoradas))
print("\nNenhum stream foi testado. Validação continua pendente.")
