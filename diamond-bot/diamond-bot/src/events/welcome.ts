import { GuildMember, EmbedBuilder, TextChannel } from "discord.js";

export async function handleWelcome(member: GuildMember) {
  const channel = member.guild.systemChannel;
  if (!channel) return;

  const memberCount = member.guild.memberCount;

  const embed = new EmbedBuilder()
    .setTitle("Welcome!")
    .setDescription(
      `Hey ${member}, welcome to **${member.guild.name}**! You are member #${memberCount}.`
    )
    .setColor(0x2ecc71)
    .setThumbnail(member.user.displayAvatarURL({ size: 256 }))
    .setTimestamp()
    .setFooter({ text: "We're glad to have you!" });

  await (channel as TextChannel).send({ embeds: [embed] });
}
