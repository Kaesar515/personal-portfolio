# Third-Party License Notices

The [runtime dependency notices](../public/third-party-notices.txt) reproduce the license files of the 38 installed runtime packages, together with the MIT license for the Tailwind-generated styles and the CC0 text for the verified Simple Icons LinkedIn path, plus the MIT text for the matching Heroicons outline paths. Vite copies this text file into the production output so it accompanies the deployed application as `/third-party-notices.txt`.

The portfolio's own license does not replace these terms. Build tools also retain their licenses in their package distributions; the Tailwind license is included here because its generated style implementation is distributed with the site. This inventory does not certify personal-image, icon or trademark rights; see [AssetLicensing](AssetLicensing.md).

When changing the lockfile, review installed runtime license texts and update the notices together. Preserve original copyright and permission text. The html-parse-stringify 3.0.1 package omits a dedicated license file; its notice is supplemented from the [upstream license](https://github.com/HenrikJoreteg/html-parse-stringify/blob/master/LICENSE). Do not invent a missing rights-holder attribution.
