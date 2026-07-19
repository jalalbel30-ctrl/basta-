const {
    Client,
    GatewayIntentBits,
    Partials,
    EmbedBuilder,
    ActionRowBuilder,
    ButtonBuilder,
    ButtonStyle,
    UserSelectMenuBuilder
} = require("discord.js");


const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMembers
    ],
    partials: [
        Partials.User,
        Partials.GuildMember
    ]
});


const TOKEN = "MTUyNjM3MTYyMTkxNTU5NDk5Mw.GAUpF7.XqjbbPK4KK-Y4au4ovlvGFydLXZoyJa3eu2sjA";

const ROLES = {
    male: "1507001295339393176",
    female: "1507001438516285490",
    active: "1506909788334850220",
    inactive: "1506923741568041071",
    amongUs: "1506887098530136227",
    miniGames: "1521963049215328416",
    queen: "1509534504492994650"
};

const CHANNELS = {
    logs: "1513240628413337884",
    panel: "1522774382790049842"
};


const ADMIN_ROLE = "1507125795674390548";


const activationData = new Map();



client.once("ready", () => {
    console.log(`✅ Logged in as ${client.user.tag}`);
});

client.on("interactionCreate", async interaction => {

    if (!interaction.isChatInputCommand()) return;


    if (interaction.commandName === "setup") {


        if (!interaction.member.roles.cache.has(ADMIN_ROLE)) {

            return interaction.reply({
                content: "❌ ليس لديك صلاحية.",
                ephemeral: true
            });

        }


        const channel = interaction.guild.channels.cache.get(
            CHANNELS.panel
        );


        const embed = new EmbedBuilder()
            .setColor("Green")
            .setTitle("✅ نظام تفعيل الأعضاء")
            .setDescription(
                "اضغط على الزر لتفعيل عضو."
            );


        const row = new ActionRowBuilder()
            .addComponents(

                new ButtonBuilder()
                    .setCustomId("start_activate")
                    .setLabel("تفعيل عضو")
                    .setStyle(ButtonStyle.Success)

            );


        await channel.send({
            embeds: [embed],
            components: [row]
        });


        await interaction.reply({
            content: "✅ تم إرسال البانل.",
            ephemeral: true
        });

    }

});
client.on("interactionCreate", async interaction => {

    if (!interaction.isButton()) return;


    if (interaction.customId !== "start_activate") return;


    const menu = new UserSelectMenuBuilder()
        .setCustomId("select_member")
        .setPlaceholder("اختر العضو المراد تفعيله")
        .setMinValues(1)
        .setMaxValues(1);


    const row = new ActionRowBuilder()
        .addComponents(menu);



    await interaction.reply({

        content: "👤 اختر العضو الذي تريد تفعيله:",

        components: [row],

        ephemeral: true

    });

});



client.on("interactionCreate", async interaction => {


    if (!interaction.isUserSelectMenu()) return;


    if (interaction.customId !== "select_member") return;



    const memberId = interaction.values[0];


    const member = await interaction.guild.members.fetch(memberId)
        .catch(() => null);



    if (!member) {

        return interaction.reply({

            content: "❌ لم أجد العضو.",

            ephemeral: true

        });

    }



    activationData.set(interaction.user.id, {

        memberId: member.id,

        gender: null

    });



    const embed = new EmbedBuilder()

        .setColor("Blue")

        .setTitle("🚻 اختيار الجنس")

        .setDescription(
            `العضو: ${member}\n\nاختر الجنس:`
        );



    const buttons = new ActionRowBuilder()

        .addComponents(

            new ButtonBuilder()

                .setCustomId("gender_male")

                .setLabel("👨 رجل")

                .setStyle(ButtonStyle.Primary),


            new ButtonBuilder()

                .setCustomId("gender_female")

                .setLabel("👩 امرأة")

                .setStyle(ButtonStyle.Danger)

        );



    await interaction.update({

        embeds: [embed],

        components: [buttons]

    });


});
client.on("interactionCreate", async interaction => {


    if (!interaction.isButton()) return;



    const data = activationData.get(interaction.user.id);



    if (interaction.customId === "gender_male" || interaction.customId === "gender_female") {


        if (!data) {

            return interaction.reply({

                content: "❌ انتهت جلسة التفعيل.",

                ephemeral: true

            });

        }



        data.gender = interaction.customId === "gender_male"
            ? "رجل"
            : "امرأة";



        activationData.set(interaction.user.id, data);



        const row = new ActionRowBuilder()

            .addComponents(

                new ButtonBuilder()

                    .setCustomId("staff_yes")

                    .setLabel("✅ Staff")

                    .setStyle(ButtonStyle.Success),


                new ButtonBuilder()

                    .setCustomId("staff_no")

                    .setLabel("❌ ليس Staff")

                    .setStyle(ButtonStyle.Secondary)

            );



        return interaction.update({

            content: "👔 هل العضو Staff؟",

            embeds: [],

            components: [row]

        });

    }




    if (
        interaction.customId !== "staff_yes" &&
        interaction.customId !== "staff_no"
    ) return;




    if (!data) {

        return interaction.reply({

            content: "❌ انتهت جلسة التفعيل.",

            ephemeral: true

        });

    }




    const member = await interaction.guild.members.fetch(data.memberId)
        .catch(() => null);



    if (!member) {

        return interaction.reply({

            content: "❌ العضو غير موجود.",

            ephemeral: true

        });

    }




    const isStaff = interaction.customId === "staff_yes";



    try {


        if (member.roles.cache.has(ROLES.inactive)) {

            await member.roles.remove(ROLES.inactive);

        }



    
        await member.roles.add([

            ROLES.active,

            ROLES.amongUs,

            ROLES.miniGames

        ]);



        if (data.gender === "رجل") {

            await member.roles.add(ROLES.male);



            if (member.roles.cache.has(ROLES.female)) {

                await member.roles.remove(ROLES.female);

            }


            if (member.roles.cache.has(ROLES.queen)) {

                await member.roles.remove(ROLES.queen);

            }

        }




        if (data.gender === "امرأة") {


            await member.roles.add([

                ROLES.female,

                ROLES.queen

            ]);



            if (member.roles.cache.has(ROLES.male)) {

                await member.roles.remove(ROLES.male);

            }

        }

        const logChannel = interaction.guild.channels.cache.get(
            CHANNELS.logs
        );



        if (logChannel) {


            const logEmbed = new EmbedBuilder()

                .setColor("Green")

                .setTitle("✅ تم تفعيل عضو")

                .addFields(

                    {
                        name: "👤 العضو",
                        value: `${member}\n${member.id}`
                    },

                    {
                        name: "🚻 الجنس",
                        value: data.gender
                    },

                    {
                        name: "👔 Staff",
                        value: isStaff ? "✅ نعم" : "❌ لا"
                    },

                    {
                        name: "👮 المشرف",
                        value: `${interaction.user}`
                    },

                    {
                        name: "🕒 الوقت",
                        value: `<t:${Math.floor(Date.now()/1000)}:F>`
                    }

                )

                .setTimestamp();



            await logChannel.send({

                embeds: [logEmbed]

            });

        }





        activationData.delete(interaction.user.id);



        await interaction.update({

            content: "✅ تم تفعيل العضو بنجاح.",

            embeds: [],

            components: []

        });



    } catch (error) {


        console.error(error);



        await interaction.reply({

            content:
            "❌ حدث خطأ أثناء إعطاء الرتب. تأكد أن رتبة البوت أعلى من الرتب.",

            ephemeral: true

        });


    }


});
client.login(TOKEN);