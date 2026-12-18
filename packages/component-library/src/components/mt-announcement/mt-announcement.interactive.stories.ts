import meta, {
  Variants,
  type MtAnnouncementMeta,
  type MtAnnouncementStory,
} from "./mt-announcement.stories";

export default {
  ...meta,
  title: "Components/Announcement/Interaction tests",
  tags: ["!autodocs"],
} as MtAnnouncementMeta;

export const VisualTestVariants: MtAnnouncementStory = {
  ...Variants,
  name: "Render each variant",
};
