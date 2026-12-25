FROM ubuntu:18.04

ENV DEBIAN_FRONTEND=noninteractive \
    FORCE_UNSAFE_CONFIGURE=1 \
    LANG=C.UTF-8 \
    LC_ALL=C.UTF-8

# Enable 32-bit i386 architecture for Broadcom ARM legacy 32-bit toolchain
RUN printf 'Acquire::http::Pipeline-Depth "0";\nAcquire::http::No-Cache "true";\nAcquire::BrokenProxy "true";\nAcquire::Retries "5";\n' > /etc/apt/apt.conf.d/99fixbadproxy && \
    dpkg --add-architecture i386 && \
    apt-get update && \
    apt-get install -y --no-install-recommends \
        autoconf \
        autoconf-archive \
        automake \
        autopoint \
        bash \
        bc \
        bison \
        bzip2 \
        ca-certificates \
        cmake \
        cpio \
        curl \
        diffutils \
        docbook-xsl \
        fakeroot \
        file \
        flex \
        g++ \
        gawk \
        gcc \
        gettext \
        git \
        gperf \
        groff-base \
        gtk-doc-tools \
        intltool \
        lib32ncurses5 \
        lib32stdc++6 \
        lib32z1 \
        libc6:i386 \
        libc6-i386 \
        libelf-dev \
        libelf1:i386 \
        libexpat1-dev \
        libglib2.0-dev \
        liblzo2-dev \
        libncurses5:i386 \
        libncurses5-dev \
        libproxy-dev \
        libssl-dev \
        libstdc++6:i386 \
        libtool \
        libtool-bin \
        libxml-parser-perl \
        lzma \
        m4 \
        make \
        nano \
        patch \
        perl \
        pkg-config \
        python \
        python3 \
        rsync \
        shtool \
        squashfs-tools \
        subversion \
        tar \
        texinfo \
        unzip \
        uuid-dev \
        wget \
        xsltproc \
        xz-utils \
        zlib1g \
        zlib1g:i386 \
        zlib1g-dev && \
    rm -rf /var/lib/apt/lists/*

# Asuswrt-Merlin Makefiles expect bash for /bin/sh
RUN ln -sf /bin/bash /bin/sh

# Additional autotools macro package required by ipset_arm (ltdl.m4)
RUN apt-get update && apt-get install -y --no-install-recommends libltdl-dev && rm -rf /var/lib/apt/lists/*

WORKDIR /work
CMD ["/bin/bash"]
