from setuptools import setup, find_packages

with open("requirements.txt") as f:
    install_requires = [l.strip() for l in f.readlines() if l.strip()]

setup(
    name="epzr_one",
    version="1.0.0",
    description="EPZR One – Emirates Park Zoo & Resort Group Unified Digital Portal",
    author="Emirates Park Zoo & Resort Group",
    author_email="it@emiratesparkzoo.com",
    packages=find_packages(),
    zip_safe=False,
    include_package_data=True,
    install_requires=install_requires,
)
