// Response for GAS
const http = require("http");
http.createServer(function (request, response) {
    response.writeHead(200, { "Content-Type": "text/plain" });
    response.end("Discord bot is active now \n");
  })
  .listen(3000);

// Discord bot implements
const { Client, Intents } = require("discord.js");
const client = new Client({
  intents: [Intents.FLAGS.GUILDS, Intents.FLAGS.GUILD_MESSAGES]
});

client.on("ready", () => {
  console.log("a")
  // botのステータス表示
  client.user.setPresence({
    activities: [{ name: "with discord.js" }],
    status: "online",
  });
  console.log("bot is ready!");
});

const botid = "BotのユーザーID";
client.on("messageCreate", message => {
  // 自分(botid)のメッセージには反応しない
  if (message.author.id === botid) {
    return;
  }
  // DMには応答しない
  if (message.channel.type == "dm") {
    return;
  }

  var msg = message;

  // botへのリプライは無視
  if (message.mentions.has(client.user)) {
    return;
  } else {
    // GASにメッセージを送信
    sendGAS(msg);
    //デバッグ時はコメント解除する
    //console.log(msg)
    return;
  }

  function sendGAS(msg) {
    // LINE Messaging API風の形式に仕立てる(GASでの場合分けが楽になるように)
    var jsonData = {
      events: [
        {
          type: "discord",
          name: message.author.username,
          message: message.content
        }
      ]
    };
    // GAS URLに送る
    post(process.env.GAS_URL, jsonData);
  }

  function post(url, data) {
    //requestモジュールを使う
    var request = require("request");
    var options = {
      uri: url,
      headers: { "Content-type": "application/json" },
      json: data,
      followAllRedirects: true
    };
    // postする
    request.post(options, function (error, response, body) {
      if (error != null) {
        msg.reply("更新に失敗しました");
        return;
      }

      var userid = response.body.userid;
      var channelid = response.body.channelid;
      var message = response.body.message;
      if (
        userid != undefined &&
        channelid != undefined &&
        message != undefined
      ) {
        var channel = client.channels.cache.get(channelid);
        if (channel != null) {
          channel.send(message);
          console.log(message);
        }
      }
    });
  }
});

if (process.env.DISCORD_BOT_TOKEN == undefined) {
  console.log("please set ENV: DISCORD_BOT_TOKEN");
  process.exit(0);
}

console.log("Attempting to log in...");
client.login(process.env.DISCORD_BOT_TOKEN)
  .then(() => {
    console.log("logged in");
  })
  .catch(err => {
    console.error("Login Error:", err);
  });
