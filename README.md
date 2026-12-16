# tri-door

Projeto pessoal de IoT que detecta se uma porta está aberta ou fechada. Um ESP32 mede a distância com um sensor ultrassônico e envia as leituras via MQTT para uma aplicação NestJS, que as salva no PostgreSQL.

> Projeto em etapa inicial. Por enquanto, tudo roda localmente.

## Como funciona

```
ESP32 + sensor ──MQTT──> Mosquitto ──> NestJS ──> PostgreSQL
                                          ^
                                          └── API REST (cadastro de portas)
```

- Distância acima de **20 cm** significa porta aberta
- O buzzer toca uma vez ao abrir e duas ao fechar
- O ESP32 publica no tópico `home/command` a cada segundo ou quando o estado muda
- A mensagem tem o formato `distancia,deviceID` (exemplo: `35.20,1`)
- Só são salvas leituras de portas cadastradas e ativas

## Tecnologias

ESP32 (C++/Arduino), Mosquitto, NestJS, TypeScript, TypeORM e PostgreSQL.

## Hardware

| Componente | Pino do ESP32 |
| --- | --- |
| Sensor ultrassônico (TRIG) | GPIO 5 |
| Sensor ultrassônico (ECHO) | GPIO 18 |
| Buzzer | GPIO 19 |

> Se o sensor for um HC-SR04 alimentado em 5 V, use um divisor de tensão no ECHO. O ESP32 trabalha com 3,3 V.

## Como rodar

### Pré-requisitos

- Node.js (versão LTS recente)
- PostgreSQL
- Mosquitto
- Arduino IDE, com suporte a ESP32 e a biblioteca PubSubClient

### 1. Mosquitto

Crie o usuário (o comando pede a senha):

```bash
mosquitto_passwd -c passwordfile seu_usuario
```

No `mosquitto.conf`, ajuste o caminho do arquivo de senhas:

```
listener 1883
allow_anonymous false
password_file C:\caminho\para\passwordfile
```

Reinicie o Mosquitto. No Windows, libere a porta 1883 no firewall para a rede local.

### 2. Banco de dados

Crie um banco no PostgreSQL:

```sql
CREATE DATABASE tridoor;
```

### 3. Aplicação

```bash
git clone https://github.com/luccasmachhado/tri-door.git
cd tri-door
npm install
```

Crie um arquivo `.env` na raiz:

```env
PORT=3000

BROKER_URL=mqtt://localhost:1883
MQTT_USER=seu_usuario
MQTT_PASSWORD=sua_senha

DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=sua_senha
DB_NAME=tridoor
```

Inicie:

```bash
npm run start:dev
```

As tabelas são criadas automaticamente (`synchronize: true`, indicado apenas para desenvolvimento).

### 4. Cadastre uma porta

```http
POST http://localhost:3000/door
Content-Type: application/json

{
  "deviceID": 1,
  "name": "Porta da Frente",
  "isActive": true
}
```

O `deviceID` deve ser igual ao `DEVICE_ID` definido no código do ESP32.

### 5. ESP32

No código do ESP32, preencha o Wi-Fi e os dados do MQTT. Em `mqtt_server`, use o IP do computador na rede local (não use `localhost`). Em `mqtt_port`, use o número `1883`, sem aspas. Depois, grave na placa.

## API

| Método | Rota | Descrição |
| --- | --- | --- |
| GET | `/door` | Lista as portas |
| GET | `/door/:id` | Busca uma porta |
| POST | `/door` | Cadastra uma porta |
| PATCH | `/door/:id` | Atualiza, ativa ou desativa |
| DELETE | `/door/:id` | Remove uma porta |

Há exemplos prontos em [`client.rest`](client.rest).

## Próximos passos

- [ ] Salvar apenas as mudanças de estado
- [ ] Consultar o histórico de leituras pela API
- [ ] Validar os dados recebidos pela API
