const { REST, Routes, SlashCommandBuilder } = require("discord.js");

const CLIENT_ID = "1526371621915594993";
const TOKEN = "process.env.TOKEN";
const GUILD_ID = "1506874378380640266";


const commands = [

    new SlashCommandBuilder()
        .setName("setup")
        .setDescription("إرسال بانل تفعيل الأعضاء")

].map(command => command.toJSON());



const rest = new REST({
    version: "10"
}).setToken(TOKEN);



(async () => {

    try {

        console.log("⏳ جاري تسجيل الأوامر...");


        await rest.put(
            Routes.applicationGuildCommands(
                CLIENT_ID,
                GUILD_ID
            ),
            {
                body: commands
            }
        );


        console.log("✅ تم تسجيل الأمر بنجاح");

    } catch (error) {

        console.error(error);

    }

})();